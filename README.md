### Manuel Utilisateur pour l'Application de Simulation de Jeu-Concours

#### **Présentation**
Ce manuel vous guide dans l’utilisation de l’application de simulation de jeu-concours. L’application permet de gérer les concours, de simuler un classement basé sur les données blockchain et de visualiser les résultats sous forme d’une course animée et immersive.

---

### **Commencer avec l'application**

#### **1. Accéder à l'application**
Pour utiliser l’application, accédez à l’URL suivante dans votre navigateur:
```text
http://localhost:3000/?name=<NOM_CONCOURS>&participants=<JSON_PARTICIPANTS>
```

**Remplacez les valeurs suivantes**:
- **`<NOM_CONCOURS>`** : Nom du jeu-concours récupéré depuis la blockchain.
- **`<JSON_PARTICIPANTS>`** : Un objet JSON encodé en URL, où:
    - Les clés représentent les identifiants uniques (12 caractères hexadécimaux, par exemple la section finale d’un UUIDv7).
    - Les valeurs représentent les noms associés à ces identifiants.

**Exemple d’URL:**
```text
http://localhost:3000/?name=Raffle3&participants=%7B%22ed192842a2fc%22%3A%22Alice%22%2C%2297026271dcda%22%3A%22Bob%22%2C%22955807affbfd%22%3A%22Charlie%22%2C%22d7429a0bc1a6%22%3A%22David%22%2C%22d1c539b45af9%22%3A%22Eve%22%7D
```

Cet exemple représente le jeu-concours **Raffle3** avec les participants suivants:
- **ed192842a2fc** : Alice
- **97026271dcda** : Bob
- **955807affbfd** : Charlie
- **d7429a0bc1a6** : David
- **d1c539b45af9** : Eve

#### **Note importante**
Les identifiants des participants doivent être des chaînes de 12 caractères alphanumériques en hexadécimal. Nous recommandons d’utiliser la section finale d’un UUIDv7 comme identifiant unique pour garantir leur unicité et compatibilité avec le système.

---

#### **2. Configurer les paramètres de simulation**
L'application accepte les paramètres suivants via l'URL :

- **`name`** : Le nom du concours (obligatoire).
- **`duration`** : Durée de la simulation (optionnelle). Si elle est omise, une durée par défaut sera utilisée.
- **`participants`** : Un objet JSON des participants, avec les identifiants comme clés et les noms comme valeurs (obligatoire).

---

### **Soumettre un Jeu-Concours**

#### **1. Appeler l’API pour soumettre un concours**
Pour soumettre le jeu-concours et définir le classement et la distribution des prix, appelez l’API suivante:
```text
POST /api/raffle
```

#### **2. Format du Payload**
Soumettez un payload au format JSON avec la structure suivante:
```json
{
  "name": "<NOM_CONCOURS>",
  "prizes": [
    {
      "name": "<NOM_PRIX>",
      "premiumLevel": <NIVEAU_PRIORITE>
    },
    {
      "name": "<NOM_PRIX>",
      "premiumLevel": <NIVEAU_PRIORITE>
    }
  ],
  "participants": [
    "<UUID_HEX_1>",
    "<UUID_HEX_2>",
    "<UUID_HEX_3>"
  ]
}
```

- **`name`** : Nom du concours.
- **`prizes`** : Liste des prix à distribuer. Chaque prix inclut:
    - `name` : Nom du prix.
    - `premiumLevel` : Niveau de priorité d'affectaction (les chiffres plus bas ont une priorité moins élévée).
- **`participants`** : Liste des identifiants uniques des participants (chaînes de 12 caractères hexadécimaux).

**Exemple de Payload**:
```json
{
  "name": "Raffle3",
  "prizes": [
    { "name": "Prize 2", "premiumLevel": 2 },
    { "name": "Prize 1", "premiumLevel": 1 }
  ],
  "participants": [
    "ed192842a2fc",
    "97026271dcda",
    "955807affbfd",
    "d7429a0bc1a6",
    "d1c539b45af9"
  ]
}
```

#### **3. Réponse de l’API**
L'API renvoie un hash de transaction pour indiquer que le concours a été soumis.

**Exemple de Réponse:**
```json
{
  "receipt": {
    "_type": "TransactionReceipt",
    "blockHash": "0xfefa2543dc268aa4da1ed027eb70b50e03ff72b44f0071fc7de9007523edcc6b",
    "blockNumber": 3,
    "contractAddress": null,
    "cumulativeGasUsed": "337285",
    "from": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    "gasPrice": "1777026976",
    "blobGasUsed": null,
    "blobGasPrice": "1",
    "gasUsed": "337285",
    "hash": "0x7c6701e9725d6ac5c2dc3501546c65e8e56f05e264fadec2c05bbb5a6e938488",
    "index": 0,
    "logs": [
      {
        "_type": "log",
        "address": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
        "blockHash": "0xfefa2543dc268aa4da1ed027eb70b50e03ff72b44f0071fc7de9007523edcc6b",
        "blockNumber": 3,
        "data": "0x00000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000007526166666c653300000000000000000000000000000000000000000000000000",
        "index": 0,
        "topics": [
          "0xf0c568e1370884dd890a8d6079980edf5a3b124318a14e02e9e536d52d1c5da8"
        ],
        "transactionHash": "0x7c6701e9725d6ac5c2dc3501546c65e8e56f05e264fadec2c05bbb5a6e938488",
        "transactionIndex": 0
      },
      {
        "_type": "log",
        "address": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
        "blockHash": "0xfefa2543dc268aa4da1ed027eb70b50e03ff72b44f0071fc7de9007523edcc6b",
        "blockNumber": 3,
        "data": "0x00000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000007526166666c653300000000000000000000000000000000000000000000000000",
        "index": 1,
        "topics": [
          "0xb62bcb4c91b15592feeed0c4f79b4efc563686d61698b68e5b17b6e630f8b30f"
        ],
        "transactionHash": "0x7c6701e9725d6ac5c2dc3501546c65e8e56f05e264fadec2c05bbb5a6e938488",
        "transactionIndex": 0
      }
    ],
    "logsBloom": "0x00000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000200000000000000000000040000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000040000000000200000000000000000000000000000000000200000000000000000000000000000000000000000040000000000000000000000000000000000000000000001000000000000000020000000000000000000000000000000000000000000000000000000000",
    "status": 1,
    "to": "0x5FbDB2315678afecb367f032d93F642f64180aa3"
  }
}
```

---

### **Suivre la Transaction**
Une fois le hash de transaction reçu, attendez qu’elle soit confirmée sur la blockchain avant de lancer la simulation. Vous pouvez utiliser un explorateur blockchain ou une API pour vérifier le statut de la transaction.

---

### **Démarrer la Simulation du Jeu-Concours**
Lorsque la transaction est confirmée :
1. Ouvrez l’URL générée pour lancer le replay de la simulation.
2. La simulation:
    - Affiche les avatars des participants.
    - Anime leur progression dans la course selon le classement obtenu sur la blockchain.
    - Indique les gagnants et les prix attribués.

---

### **Résolution des Problèmes**
1. **Les participants ne s’affichent pas:**
    - Assurez-vous que le paramètre `participants` est correctement encodé en URL.
    - Vérifiez que la structure JSON respecte le format attendu.

2. **La transaction n’est pas confirmée:**
    - Vérifiez le hash de transaction dans un explorateur blockchain.
    - Assurez-vous que la blockchain est en ligne et fonctionnelle.

3. **Distribution incorrecte des prix:**
    - Validez que le tableau `prizes` dans le payload est correctement configuré.

---

### **Questions Fréquentes**

#### **1. Comment encoder le JSON `participants` dans l’URL?**
Utilisez un encodeur en ligne ou une fonction JavaScript comme:
```javascript
encodeURIComponent(JSON.stringify(participants));
```

#### **2. Que se passe-t-il si le paramètre `duration` est absent?**
La simulation utilisera une durée par défaut.

#### **3. Puis-je ajouter des participants après le démarrage du jeu-concours?**
Non, les participants doivent être finalisés avant de soumettre le concours.

---

### **Support**
Pour toute assistance, contactez notre support à: [contact@p2enjoy.studio].
# lottery
# lottery
