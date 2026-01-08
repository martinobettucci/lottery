include .env

.PHONY: build test deploy clean

# Variables
_RPC_URL?=${RPC_URL}
_PRIVATE_KEY?=${PRIVATE_KEY}

# Commands
build:
	forge build

test:
	forge test

deploy:
	forge create --rpc-url $(_RPC_URL) --private-key $(_PRIVATE_KEY) src/BoontyRaffle.sol:BoontyRaffle --broadcast

clean:
	forge clean

# Vous pouvez même combiner des commandes
build-and-test: build test

# Ou ajouter des options spécifiques
test-verbose:
	forge test -vv