// SPDX-License-Identifier: LGPL-3.0-or-later

pragma solidity ^0.8.18;

import "forge-std/Script.sol";
import "../src/BoontyRaffle.sol";

contract BoontyRaffleScript is Script {
    BoontyRaffle public boontyRaffle;

    function setUp() public {
        // Deploy the Raffle contract
        boontyRaffle = new BoontyRaffle();
        console.log("Raffle contract deployed at:", address(boontyRaffle));
    }

    function run() public {
        // Begin broadcasting transactions
        vm.startBroadcast();

        // Example: Deploy contract only
        console.log("Raffle contract initialized and ready for interaction.");

        vm.stopBroadcast();
    }
}
