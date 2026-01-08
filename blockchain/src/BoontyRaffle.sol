// SPDX-License-Identifier: LGPL-3.0-or-later
pragma solidity ^0.8.18;

contract BoontyRaffle {
    address public owner;

    struct Prize {
        string name;
        uint256 premiumLevel; // Higher number means higher priority
    }

    struct Contest {
        string name;
        Prize[] prizes;
        string[] participants; // 12-char alphanumeric identifiers
        uint256 randomSeed; // Stored seed for deterministic shuffle
    }

    mapping(string => Contest) private contestsByName; // Store contests by name
    uint256 public contestCount;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can perform this action");
        _;
    }

    event ContestCreated(string name);
    event DrawExecuted(string name);

    constructor() {
        owner = msg.sender;
    }

    function createAndExecuteRaffle(
        string memory _name,
        Prize[] memory _prizes,
        string[] memory _participants
    ) external onlyOwner {
        require(_prizes.length > 0, "There must be at least one prize");
        require(contestsByName[_name].prizes.length == 0, "Raffle name must be unique");

        for (uint256 i = 0; i < _prizes.length - 1; i++) {
            require(_prizes[i].premiumLevel >= _prizes[i + 1].premiumLevel, "Prizes must be ordered by descending premium level");
        }

        Contest storage contest = contestsByName[_name];
        contest.name = _name;
        contest.randomSeed = uint256(keccak256(abi.encode(block.prevrandao, contestCount))); // Generate seed
        contestCount++;

        for (uint256 i = 0; i < _prizes.length; i++) {
            contest.prizes.push(_prizes[i]);
        }

        for (uint256 i = 0; i < _participants.length; i++) {
            require(bytes(_participants[i]).length == 12, "Participant ID must be 12 characters long");
            contest.participants.push(_participants[i]);
        }

        emit ContestCreated(_name);
        emit DrawExecuted(_name);
    }

    function getWinners(string memory _name) external view returns (string[] memory) {
        Contest storage contest = contestsByName[_name];
        require(bytes(contest.name).length != 0, "Contest does not exist");

        string[] memory sortedParticipants = shuffleParticipantsWithSeed(contest.participants, contest.randomSeed);

        return sortedParticipants;
    }

    function shuffleParticipantsWithSeed(string[] memory participants, uint256 seed) internal pure returns (string[] memory)
    {
        uint256 length = participants.length;
        for (uint256 i = 0; i < length; i++) {
            // On restreint la plage du randomIndex pour qu'il parte de i et aille jusqu'à la fin
            uint256 randomIndex = (uint256(keccak256(abi.encode(seed, i))) % (length - i)) + i;
            // Échange en place
            string memory temp = participants[i];
            participants[i] = participants[randomIndex];
            participants[randomIndex] = temp;
        }
        return participants;
    }

    function getContest(string memory _name) external view returns (Contest memory) {
        Contest storage contest = contestsByName[_name];
        require(bytes(contest.name).length != 0, "Contest does not exist");
        return contest;
    }
}
