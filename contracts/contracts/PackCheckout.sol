// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {SafeERC20, IERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract PackCheckout {
    using SafeERC20 for IERC20;
    IERC20 public immutable token;
    address public immutable treasury;
    uint256 public immutable price;
    mapping(bytes32 => bool) public used;
    event PackPurchased(bytes32 indexed orderId, address indexed buyer, uint256 amount);

    constructor(address asset, address recipient, uint256 cost) {
        require(asset.code.length > 0 && recipient != address(0) && cost > 0);
        token = IERC20(asset);
        treasury = recipient;
        price = cost;
    }

    function buy(bytes32 orderId) external {
        require(orderId != bytes32(0) && !used[orderId] && msg.sender != treasury);
        used[orderId] = true;
        token.safeTransferFrom(msg.sender, treasury, price);
        emit PackPurchased(orderId, msg.sender, price);
    }
}
