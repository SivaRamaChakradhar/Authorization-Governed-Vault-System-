// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IAuthorizationManager {
    function verifyAuthorization(
        address vault,
        address recipient,
        uint256 amount,
        uint256 nonce,
        bytes memory signature
    ) external returns (bool);
}

contract SecureVault {
    IAuthorizationManager public authManager;
    uint256 public totalBalance;

    event Deposit(address indexed depositor, uint256 amount);
    event Withdrawal(address indexed recipient, uint256 amount);

    constructor(address _authManager) {
        authManager = IAuthorizationManager(_authManager);
    }

    receive() external payable {
        totalBalance += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    function withdraw(
        address recipient,
        uint256 amount,
        uint256 nonce,
        bytes memory signature
    ) external {
        require(
            authManager.verifyAuthorization(address(this), recipient, amount, nonce, signature),
            "Invalid authorization"
        );
        require(totalBalance >= amount, "Insufficient balance");

        totalBalance -= amount;
        emit Withdrawal(recipient, amount);
        payable(recipient).transfer(amount);
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}