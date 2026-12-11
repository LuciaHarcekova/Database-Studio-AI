## Start your local server

brew services start mongodb-community@8.0

### Test your database independently

mongosh "mongodb://localhost:27017"
db.runCommand({ ping: 1 })