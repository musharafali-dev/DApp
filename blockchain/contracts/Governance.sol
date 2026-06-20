// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./MarketplaceToken.sol";

contract Governance is Ownable {
    
    enum ProposalState {
        PENDING,
        ACTIVE,
        DEFEATED,
        SUCCEEDED,
        QUEUED,
        EXECUTED,
        CANCELED
    }

    struct Proposal {
        uint256 id;
        address proposer;
        address[] targets;
        uint256[] values;
        bytes[] calldatas;
        string description;
        uint256 startBlock;
        uint256 endBlock;
        uint256 forVotes;
        uint256 againstVotes;
        bool executed;
        bool canceled;
        mapping(address => bool) hasVoted;
    }

    MarketplaceToken public token;
    uint256 public votingDelay = 1; // 1 block
    uint256 public votingPeriod = 50400; // ~7 days in blocks
    uint256 public proposalThreshold = 10000 * 10**18; // 10,000 MKT tokens
    uint256 public quorum = 4; // 4% quorum requirement

    mapping(uint256 => Proposal) public proposals;
    uint256 private _proposalIds;

    event ProposalCreated(uint256 proposalId, address proposer, string description);
    event VoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 weight);
    event ProposalExecuted(uint256 proposalId);
    event ParameterUpdated(string parameter, uint256 oldValue, uint256 newValue);

    constructor(address _token) Ownable(msg.sender) {
        token = MarketplaceToken(_token);
    }

    function propose(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description
    ) external returns (uint256) {
        require(token.getVotingPower(msg.sender) >= proposalThreshold, "Below proposal threshold");
        require(targets.length == values.length && targets.length == calldatas.length, "Invalid proposal parameters");

        _proposalIds++;
        uint256 proposalId = _proposalIds;

        Proposal storage newProposal = proposals[proposalId];
        newProposal.id = proposalId;
        newProposal.proposer = msg.sender;
        newProposal.targets = targets;
        newProposal.values = values;
        newProposal.calldatas = calldatas;
        newProposal.description = description;
        newProposal.startBlock = block.number + votingDelay;
        newProposal.endBlock = block.number + votingDelay + votingPeriod;

        emit ProposalCreated(proposalId, msg.sender, description);
        return proposalId;
    }

    function castVote(uint256 proposalId, uint8 support) external returns (uint256) {
        require(state(proposalId) == ProposalState.ACTIVE, "Voting not active");
        Proposal storage proposal = proposals[proposalId];
        require(!proposal.hasVoted[msg.sender], "Already voted");

        uint256 weight = token.getVotingPower(msg.sender);
        require(weight > 0, "No voting weight");

        if (support == 1) { // For
            proposal.forVotes += weight;
        } else if (support == 0) { // Against
            proposal.againstVotes += weight;
        } else {
            revert("Invalid vote option");
        }

        proposal.hasVoted[msg.sender] = true;

        emit VoteCast(msg.sender, proposalId, support, weight);
        return weight;
    }

    function execute(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) external payable returns (uint256) {
        uint256 proposalId = findProposalId(targets, values, calldatas, descriptionHash);
        require(state(proposalId) == ProposalState.SUCCEEDED, "Proposal cannot be executed");

        Proposal storage proposal = proposals[proposalId];
        proposal.executed = true;

        for (uint256 i = 0; i < proposal.targets.length; i++) {
            (bool success, ) = proposal.targets[i].call{value: proposal.values[i]}(proposal.calldatas[i]);
            require(success, "Call execution failed");
        }

        emit ProposalExecuted(proposalId);
        return proposalId;
    }

    function state(uint256 proposalId) public view returns (ProposalState) {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.id != 0, "Proposal does not exist");

        if (proposal.canceled) {
            return ProposalState.CANCELED;
        }
        if (proposal.executed) {
            return ProposalState.EXECUTED;
        }
        if (block.number < proposal.startBlock) {
            return ProposalState.PENDING;
        }
        if (block.number <= proposal.endBlock) {
            return ProposalState.ACTIVE;
        }

        uint256 totalSupply = token.totalSupply();
        uint256 quorumVotes = (totalSupply * quorum) / 100;
        
        if (proposal.forVotes + proposal.againstVotes < quorumVotes) {
            return ProposalState.DEFEATED;
        }
        if (proposal.forVotes > proposal.againstVotes) {
            return ProposalState.SUCCEEDED;
        }
        
        return ProposalState.DEFEATED;
    }

    function findProposalId(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) public view returns (uint256) {
        for (uint256 i = 1; i <= _proposalIds; i++) {
            Proposal storage p = proposals[i];
            if (keccak256(abi.encode(p.targets, p.values, p.calldatas)) == keccak256(abi.encode(targets, values, calldatas))) {
                if (keccak256(bytes(p.description)) == descriptionHash) {
                    return i;
                }
            }
        }
        revert("Proposal not found");
    }

    function updateVotingPeriod(uint256 newPeriod) external onlyOwner {
        emit ParameterUpdated("votingPeriod", votingPeriod, newPeriod);
        votingPeriod = newPeriod;
    }

    function updateQuorum(uint256 newQuorum) external onlyOwner {
        require(newQuorum <= 20, "Quorum limit is 20%");
        emit ParameterUpdated("quorum", quorum, newQuorum);
        quorum = newQuorum;
    }
}
