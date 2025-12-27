#!/bin/sh

# Wait for blockchain to be ready
sleep 5

npx hardhat run scripts/deploy.js --network local