export function parseWeb3Error(error) {
  if (!error) return 'An unknown error occurred';
  
  // Extract error message string
  let message = '';
  let code = error.code;

  if (typeof error === 'string') {
    message = error;
  } else {
    // If it is an object, check nested structures
    message = error.message || '';
    
    // Check nested ethers.js v6 error details
    if (error.info && error.info.error && error.info.error.message) {
      message = error.info.error.message;
      if (error.info.error.code) code = error.info.error.code;
    }
  }

  // 1. Signature / Action Rejection
  if (
    code === 'ACTION_REJECTED' || 
    code === 4001 || 
    message.includes('ACTION_REJECTED') || 
    message.toLowerCase().includes('user rejected') ||
    message.toLowerCase().includes('declined')
  ) {
    return 'Request declined. Please approve the signature or connection prompt in MetaMask to proceed.';
  }

  // 2. Already pending requests
  if (code === -32002 || message.includes('-32002') || message.toLowerCase().includes('already pending')) {
    return 'A connection request is already pending in MetaMask. Please open the extension manually to authorize.';
  }

  // 3. RPC Node connection failures
  if (
    message.toLowerCase().includes('could not coalesce') || 
    message.toLowerCase().includes('failed to meet quorum') ||
    message.toLowerCase().includes('network error') ||
    message.toLowerCase().includes('cannot connect')
  ) {
    return 'Network connection failed. Please ensure your local Hardhat node is running (npx hardhat node).';
  }

  // 4. Ethers specific reason extractions (e.g. require statements failing in contract)
  const reasonMatch = message.match(/reason="([^"]+)"/) || message.match(/'([^']+)'/);
  if (reasonMatch && reasonMatch[1]) {
    return `Transaction reverted: ${reasonMatch[1]}`;
  }

  // Safe string length limit to keep ui clean
  if (message.length > 120) {
    return message.substring(0, 120) + '... (Ethers error details logged in console)';
  }

  return message || 'An unexpected transaction error occurred.';
}
