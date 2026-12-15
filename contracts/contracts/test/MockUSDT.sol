// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// Rehearsal asset only. Match Tether's empty return data and allowance reset.
contract MockUSDT {
    string public constant name = "Testnet Mock USDT";
    string public constant symbol = "mUSDT";
    uint8 public constant decimals = 6;
    uint256 public constant totalSupply = 100 * 1e6;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor(address buyer) {
        require(block.chainid == 25925 || block.chainid == 31337, "test only");
        require(buyer != address(0));
        balanceOf[buyer] = totalSupply;
        emit Transfer(address(0), buyer, totalSupply);
    }

    function approve(address spender, uint256 amount) external {
        require(amount == 0 || allowance[msg.sender][spender] == 0, "reset first");
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
    }

    function transfer(address to, uint256 amount) external {
        _move(msg.sender, to, amount);
    }

    function transferFrom(address from, address to, uint256 amount) external {
        allowance[from][msg.sender] -= amount;
        _move(from, to, amount);
    }

    function _move(address from, address to, uint256 amount) private {
        require(to != address(0));
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }
}
