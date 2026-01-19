// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TokenVesting {
    address public immutable beneficiary;
    uint256 public immutable start;
    uint256 public immutable duration;

    uint256 public totalReceived;
    uint256 public released;

    event EtherFunded(address indexed from, uint256 amount);
    event EtherReleased(address indexed to, uint256 amount);

    constructor(address _beneficiary, uint256 _start, uint256 _duration) {
        require(_beneficiary != address(0), "Invalid beneficiary");
        require(_duration > 0, "Duration must be > 0");

        beneficiary = _beneficiary;
        start = _start;
        duration = _duration;
    }

    receive() external payable {
        require(msg.value > 0, "No ETH sent");
        totalReceived += msg.value;

        emit EtherFunded(msg.sender, msg.value);
    }

    function vestedAmount(uint256 timestamp) public view returns (uint256) {
        if (timestamp < start) {
            return 0;
        }

        if (timestamp >= start + duration) {
            return totalReceived;
        }

        return (totalReceived * (timestamp - start)) / duration;
    }

    function releasableAmount() public view returns (uint256) {
        return vestedAmount(block.timestamp) - released;
    }

    function release() external {
        uint256 amount = releasableAmount();
        require(amount > 0, "No releasable ETH");

        released += amount;

        (bool success, ) = payable(beneficiary).call{value: amount}("");
        require(success, "ETH transfer failed");

        emit EtherReleased(beneficiary, amount);
    }
}
