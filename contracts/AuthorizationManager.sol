// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AuthorizationManager {
    address public signer;
    mapping(bytes32 => bool) public usedAuthorizations;

    event AuthorizationConsumed(bytes32 indexed authHash);

    constructor(address _signer) {
        signer = _signer;
    }

    function verifyAuthorization(
        address vault,
        address recipient,
        uint256 amount,
        uint256 nonce,
        bytes memory signature
    ) external returns (bool) {
        bytes32 messageHash = keccak256(abi.encodePacked(vault, block.chainid, recipient, amount, nonce));
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash)
        );
        address recoveredSigner = recoverSigner(ethSignedMessageHash, signature);
        require(recoveredSigner == signer, "Invalid signature");

        bytes32 authHash = keccak256(abi.encodePacked(vault, block.chainid, recipient, amount, nonce, signature));
        require(!usedAuthorizations[authHash], "Authorization already used");

        usedAuthorizations[authHash] = true;
        emit AuthorizationConsumed(authHash);
        return true;
    }

    function recoverSigner(bytes32 _ethSignedMessageHash, bytes memory _signature)
        internal
        pure
        returns (address)
    {
        (bytes32 r, bytes32 s, uint8 v) = splitSignature(_signature);
        return ecrecover(_ethSignedMessageHash, v, r, s);
    }

    function splitSignature(bytes memory sig)
        internal
        pure
        returns (bytes32 r, bytes32 s, uint8 v)
    {
        require(sig.length == 65, "Invalid signature length");
        assembly {
            r := mload(add(sig, 32))
            s := mload(add(sig, 64))
            v := byte(0, mload(add(sig, 96)))
        }
    }
}