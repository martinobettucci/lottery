# Technical Documentation: Raffle Smart Contract

## Overview
The `Raffle` smart contract enables the creation and execution of raffles where participants are identified by unique 12-character alphanumeric strings derived from hashed UUIDs. Prizes are assigned based on a deterministic shuffle using a stored random seed, ensuring replayability and gas efficiency.

---

# Contract Components

## **State Variables**
- **`owner`**: The address of the contract owner, who has exclusive access to execute sensitive functions.
- **`contestCount`**: A counter tracking the total number of contests created.
- **`contests`**: A mapping of contest IDs to their respective `Contest` structures.

---

# **Structs**

## **Prize**
Defines a prize in the raffle:
- **`name`** (string): The name of the prize.
- **`premiumLevel`** (uint256): Indicates the priority of the prize. Higher numbers denote higher priority.

## **Contest**
Represents a raffle contest:
- **`name`** (string): The name of the contest.
- **`prizes`** (array of `Prize`): A list of prizes for the contest.
- **`participants`** (array of strings): A list of participant identifiers (12-character alphanumeric strings).
- **`randomSeed`** (uint256): A seed value used for deterministic shuffling.
- **`isDrawn`** (bool): A flag indicating whether the contest has been drawn.

---

# **Events**

## **`DrawExecuted`**
Emitted when a raffle draw is completed:
- **`contestId`** (uint256): The ID of the contest.

---

# **Functions**

## **Constructor**
Initializes the contract and sets the `owner` as the deployer:
```solidity
constructor() {
    owner = msg.sender;
}
```

## **createAndExecuteRaffle**
Creates a raffle contest, registers prizes and participants, and executes the raffle.
- **Parameters:**
    - `_name` (string): The name of the contest.
    - `_prizes` (array of `Prize`): List of prizes (must be in descending order of premium level).
    - `_participants` (array of strings): List of 12-character alphanumeric participant IDs.
- **Behavior:**
    - Validates the ordering of prizes by premium level.
    - Generates a deterministic `randomSeed` using the contest count and block randomness.
    - Marks the contest as drawn and emits a `DrawExecuted` event.

## **getWinners**
Retrieves the winners and corresponding prizes for a given contest.
- **Parameters:**
    - `_contestId` (uint256): The ID of the contest.
- **Returns:**
    - `winners` (array of strings): The participant IDs of the winners.
    - `prizes` (array of `Prize`): The prizes won by the participants.
- **Behavior:**
    - Uses the stored `randomSeed` to deterministically shuffle participants.
    - Matches shuffled participants to prizes in priority order.

## **shuffleParticipantsWithSeed**
Shuffles participants deterministically using a seed.
- **Parameters:**
    - `participants` (array of strings): The list of participant IDs to shuffle.
    - `seed` (uint256): The random seed for deterministic shuffling.
- **Returns:**
    - `shuffled` (array of strings): The shuffled list of participants.
- **Behavior:**
    - Implements a simple shuffling algorithm based on the seed.

---

# Workflow

1. **Creating and Executing a Raffle:**
    - Call `createAndExecuteRaffle` with the contest name, prizes, and participants.
    - The function validates inputs, generates a random seed, and shuffles participants to determine winners.

2. **Retrieving Winners:**
    - Call `getWinners` with the contest ID to retrieve winners and prizes.
    - The function uses the stored random seed to replay the shuffle and derive winners.

---

# Design Considerations

## **Gas Optimization**
- Winners are not stored in state; instead, they are determined dynamically using the random seed.
- This minimizes storage costs while ensuring deterministic replayability of the raffle.
- Prizes must be stored in the reserve premium order to save on gas during winners-prizes assignments (save a o*n agains à o(n) complexity).

## **Replayability**
- The use of `randomSeed` ensures deterministic behavior for reproducing raffle results.

## **Security**
- The `onlyOwner` modifier restricts sensitive operations to the contract owner.
- Participant IDs are validated to be exactly 12 characters long, ensuring data integrity.

---

# Example Usage

## Deploying and Executing a Raffle
```solidity
// Example Prizes
Prize[] memory prizes = new Prize[](3);
prizes[0] = Prize("Car", 3);
prizes[1] = Prize("Bike", 2);
prizes[2] = Prize("Gift Card", 1);

// Example Participants
string[] memory participants = new string[](3);
participants[0] = "ABC123XYZ456";
participants[1] = "DEF456UVW789";
participants[2] = "GHI789LMN012";

// Create and Execute Raffle
raffle.createAndExecuteRaffle("Summer Giveaway", prizes, participants);
```

## Retrieving Winners
```solidity
(string[] memory winners, Prize[] memory prizes) = raffle.getWinners(0);
```

This documentation provides comprehensive specifications for the `Raffle` smart contract. Let me know if additional details are required!

## Foundry

**Foundry is a blazing fast, portable and modular toolkit for Ethereum application development written in Rust.**

Foundry consists of:

-   **Forge**: Ethereum testing framework (like Truffle, Hardhat and DappTools).
-   **Cast**: Swiss army knife for interacting with EVM smart contracts, sending transactions and getting chain data.
-   **Anvil**: Local Ethereum node, akin to Ganache, Hardhat Network.
-   **Chisel**: Fast, utilitarian, and verbose solidity REPL.

## Documentation

https://book.getfoundry.sh/

## Usage

### Build

```shell
$ forge build
```

### Test

```shell
$ forge test
```

### Format

```shell
$ forge fmt
```

### Gas Snapshots

```shell
$ forge snapshot
```

### Anvil

```shell
$ anvil
```

### Deploy

```shell
$ forge script script/Counter.s.sol:CounterScript --rpc-url <your_rpc_url> --private-key <your_private_key>
```

### Cast

```shell
$ cast <subcommand>
```

### Help

```shell
$ forge --help
$ anvil --help
$ cast --help
```
