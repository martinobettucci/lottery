// SPDX-License-Identifier: LGPL-3.0-or-later
pragma solidity ^0.8.18;

import "forge-std/Test.sol";
import "../src/BoontyRaffle.sol";

contract BoontyRaffleTest is Test {
    BoontyRaffle public boontyRaffle;
    address public owner;

    // Exemples de tableaux de test
    BoontyRaffle.Prize[] internal prizes;
    string[] internal participants;

    function setUp() public {
        owner = address(this);
        boontyRaffle = new BoontyRaffle();

        // Préparation d'exemples de prizes (triés par premiumLevel décroissant)
        prizes.push(BoontyRaffle.Prize({name: "GrandPrize", premiumLevel: 3}));
        prizes.push(BoontyRaffle.Prize({name: "SecondPrize", premiumLevel: 2}));
        prizes.push(BoontyRaffle.Prize({name: "ThirdPrize", premiumLevel: 1}));

        // Préparation d'exemples de participants (chaînes de 12 caractères)
        participants.push("aaaaaaaaaaaa");
        participants.push("bbbbbbbbbbbb");
        participants.push("cccccccccccc");
        participants.push("dddddddddddd");
        participants.push("eeeeeeeeeeee");
        participants.push("ffffffffffgg"); // Juste pour montrer la différence
    }

    /// @dev Test basique de création et d'exécution de raffle
    function testCreateAndExecuteRaffle() public {
        boontyRaffle.createAndExecuteRaffle("MyRaffle", prizes, participants);

        // On vérifie que le concours a bien été créé en récupérant ses données
        BoontyRaffle.Contest memory contest = boontyRaffle.getContest("MyRaffle");
        assertEq(contest.name, "MyRaffle", "Le nom du concours doit correspondre a MyRaffle");
        assertEq(contest.prizes.length, 3, "Le concours doit contenir 3 prix");
        assertEq(contest.participants.length, 6, "Le concours doit contenir 6 participants");
    }

    /// @dev Test échouant si on tente de créer un raffle sans prix
    function testFailCreateRaffleWithNoPrizes() public {
        BoontyRaffle.Prize[] memory emptyPrizes;
        boontyRaffle.createAndExecuteRaffle("NoPrizeRaffle", emptyPrizes, participants);
    }

    /// @dev Test échouant si les prix ne sont pas ordonnés par premiumLevel décroissant
    function testFailCreateRaffleWithWrongOrder() public {
        BoontyRaffle.Prize[] memory badPrizes = new BoontyRaffle.Prize[](2);
        badPrizes[0] = BoontyRaffle.Prize({name: "First", premiumLevel: 1});
        badPrizes[1] = BoontyRaffle.Prize({name: "Second", premiumLevel: 3});
        boontyRaffle.createAndExecuteRaffle("WrongOrder", badPrizes, participants);
    }

    /// @dev Test échouant si un même nom de concours est réutilisé
    function testFailCreateRaffleWithDuplicateName() public {
        // On crée une première fois
        boontyRaffle.createAndExecuteRaffle("DuplicateName", prizes, participants);
        // On réessaie avec le même nom
        boontyRaffle.createAndExecuteRaffle("DuplicateName", prizes, participants);
    }

    /// @dev Test échouant si un participant n'a pas 12 caractères
    function testFailCreateRaffleWithWrongParticipantLength() public {
        string[] memory wrongParticipants = new string[](1);
        wrongParticipants[0] = "short";
        boontyRaffle.createAndExecuteRaffle("WrongParticipant", prizes, wrongParticipants);
    }

    /// @dev Test de la fonctionnalité getWinners (vérifie simplement la taille renvoyée)
    function testGetWinners() public {
        boontyRaffle.createAndExecuteRaffle("WinnersTest", prizes, participants);
        string[] memory winners = boontyRaffle.getWinners("WinnersTest");
        assertEq(winners.length, participants.length, "Le tableau des gagnants doit avoir la meme taille que participants");
    }

    /// @dev Test spécifique pour vérifier l'absence de chaînes vides dans le résultat de getWinners
    function testNoEmptySpotsInWinners() public {
        boontyRaffle.createAndExecuteRaffle("NoEmptySpotsTest", prizes, participants);
        string[] memory winners = boontyRaffle.getWinners("NoEmptySpotsTest");

        for (uint256 i = 0; i < winners.length; i++) {
            // Vérifie que la chaîne n’est pas vide
            assertFalse(
                keccak256(bytes(winners[i])) == keccak256(bytes("")),
                string(abi.encodePacked("Le gagnant a l'index ", vm.toString(i), " est vide !"))
            );
        }
    }
}
