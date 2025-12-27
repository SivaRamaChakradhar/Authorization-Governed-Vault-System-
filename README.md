# Authorization-Governed Vault System

This project implements a secure vault system consisting of two smart contracts: `SecureVault` and `AuthorizationManager`. The vault holds funds and allows withdrawals only after validation by the authorization manager, ensuring permissions are enforced exactly once.

## Architecture

- **SecureVault**: Holds pooled funds, accepts deposits, and executes withdrawals upon valid authorization.
- **AuthorizationManager**: Validates withdrawal permissions based on off-chain signed authorizations and prevents reuse.

## Authorization Design

Authorizations are generated off-chain and consist of:
- Vault address
- Blockchain network chain ID
- Recipient address
- Withdrawal amount
- Nonce (for uniqueness)

The message is hashed as `keccak256(abi.encodePacked(vault, chainId, recipient, amount, nonce))`, then signed by an authorized signer using Ethereum's standard signing.

Replay protection is enforced by storing a hash of the entire authorization (including signature) in a mapping and marking it as used upon successful verification.

## How It Works

1. **Deposit**: Anyone can send ETH to the vault contract, increasing the total balance and emitting a `Deposit` event.
2. **Withdrawal**: To withdraw, provide recipient, amount, nonce, and signature. The authorization manager verifies the signature and checks if the authorization hasn't been used. If valid, the vault transfers the funds and emits a `Withdrawal` event.
3. **Security**: State updates occur before value transfer to prevent reentrancy. Balances are checked to avoid negative balances.

## Setup and Deployment

Run `docker-compose up` to start a local Hardhat node and deploy the contracts automatically.

The deployment script outputs contract addresses and network info.

## Assumptions

- The signer is set to the deployer's address for simplicity.
- Network is local Hardhat (chainId 1337).

## Limitations

- Only native ETH is supported.
- No frontend; interactions via scripts or direct calls.