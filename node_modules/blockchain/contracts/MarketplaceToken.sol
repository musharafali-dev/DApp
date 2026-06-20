// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MarketplaceToken is ERC20, ERC20Burnable, ERC20Permit, Ownable {

    struct StakeInfo {
        uint256 amount;
        uint256 stakedAt;
        uint256 rewardDebt;
    }

    mapping(address => StakeInfo) public stakes;
    uint256 public totalStaked;
    uint256 public rewardRate = 10; // reward multiplier/rate per block or time

    address public governance;

    event TokensStaked(address indexed user, uint256 amount);
    event TokensUnstaked(address indexed user, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount);

    constructor() 
        ERC20("Marketplace Token", "MKT") 
        ERC20Permit("Marketplace Token")
        Ownable(msg.sender)
    {
        // 100 million total supply
        _mint(msg.sender, 100000000 * 10**decimals());
    }

    modifier onlyGovernance() {
        require(msg.sender == governance, "Only governance allowed");
        _;
    }

    function setGovernance(address _governance) external onlyOwner {
        governance = _governance;
    }

    function stake(uint256 amount) external returns (bool) {
        require(amount > 0, "Cannot stake 0");
        require(balanceOf(msg.sender) >= amount, "Insufficient balance");

        // Claim rewards before updating stake
        if (stakes[msg.sender].amount > 0) {
            _claimRewards(msg.sender);
        }

        _transfer(msg.sender, address(this), amount);
        
        stakes[msg.sender].amount += amount;
        stakes[msg.sender].stakedAt = block.timestamp;
        totalStaked += amount;

        emit TokensStaked(msg.sender, amount);
        return true;
    }

    function unstake(uint256 amount) external returns (bool) {
        require(amount > 0, "Cannot unstake 0");
        require(stakes[msg.sender].amount >= amount, "Insufficient staked balance");

        _claimRewards(msg.sender);

        stakes[msg.sender].amount -= amount;
        totalStaked -= amount;
        
        _transfer(address(this), msg.sender, amount);

        emit TokensUnstaked(msg.sender, amount);
        return true;
    }

    function claimRewards() external returns (uint256) {
        return _claimRewards(msg.sender);
    }

    function _claimRewards(address user) internal returns (uint256) {
        StakeInfo storage stakeData = stakes[user];
        uint256 pendingReward = calculateReward(user);
        
        if (pendingReward > 0) {
            stakeData.stakedAt = block.timestamp;
            _mint(user, pendingReward);
            emit RewardsClaimed(user, pendingReward);
        }
        
        return pendingReward;
    }

    function calculateReward(address user) public view returns (uint256) {
        StakeInfo memory stakeData = stakes[user];
        if (stakeData.amount == 0) return 0;

        uint256 duration = block.timestamp - stakeData.stakedAt;
        // Simple APY-like reward calculation
        return (stakeData.amount * duration * rewardRate) / (365 days * 100);
    }

    function getVotingPower(address account) external view returns (uint256) {
        // Staked tokens + standard balance
        return balanceOf(account) + stakes[account].amount;
    }

    function mint(address to, uint256 amount) external onlyGovernance {
        _mint(to, amount);
    }
}
