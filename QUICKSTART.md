# DelphAI Subgraph - Quick Start

## 🚀 Ready to Deploy!

The subgraph is fully configured for BSC mainnet and ready to deploy.

## 📋 Configuration Summary

| Parameter | Value |
|-----------|-------|
| **Network** | BSC (BNB Smart Chain) |
| **Contract Address** | `0xAdEd0510716a00D093b0C77E6a45D92588FD51eE` |
| **Start Block** | 65410659 |
| **Chain ID** | 56 |

[View Contract on BscScan →](https://bscscan.com/address/0xAdEd0510716a00D093b0C77E6a45D92588FD51eE)

## ⚡ Quick Deploy

### 1. Install Dependencies
```bash
npm install
```

### 2. Generate Code
```bash
npm run codegen
```

### 3. Build
```bash
npm run build
```

### 4. Deploy to The Graph Studio

First, create a subgraph on [The Graph Studio](https://thegraph.com/studio/):
- Network: **BNB Chain**
- Name: `delphai` (or your choice)

Then authenticate and deploy:
```bash
# Authenticate (get your deploy key from Studio)
graph auth --studio <YOUR_DEPLOY_KEY>

# Deploy
npm run deploy
```

## 📊 What Gets Indexed

### Entities
- **Markets** - All prediction markets with full details
- **Users** - Creator and resolver statistics
- **Protocol Stats** - Global metrics and statistics
- **Admin Events** - Fee updates, resolver changes, withdrawals

### Events Tracked
- `MarketCreated` - New markets
- `MarketResolved` - AI resolutions
- `MarketCancelled` - Cancelled markets
- `FeeUpdated` - Fee changes
- `ResolverUpdated` - Resolver updates
- `FeesWithdrawn` - Fee withdrawals
- `TokensRecovered` - Token recoveries

## 🔍 Example Queries

### Get Latest Markets
```graphql
{
  markets(first: 5, orderBy: createdAt, orderDirection: desc) {
    id
    question
    status
    possibleOutcomes
    creator {
      id
      marketsCreated
    }
  }
}
```

### Get Protocol Stats
```graphql
{
  protocolStats(id: "protocol") {
    totalMarkets
    openMarkets
    resolvedMarkets
    marketCreationFee
  }
}
```

More examples in [example-queries.graphql](example-queries.graphql)

## 📚 Documentation

- [README.md](README.md) - Full documentation
- [DEPLOYMENT.md](DEPLOYMENT.md) - Detailed deployment guide
- [example-queries.graphql](example-queries.graphql) - Query examples

## 🛠️ Development

### Local Testing
```bash
# Generate types
npm run codegen

# Build
npm run build

# Check for errors
# (Should output: Build completed: build/subgraph.yaml)
```

### Update Subgraph
After code changes:
```bash
npm run codegen
npm run build
npm run deploy
```

## ✅ Pre-Deploy Checklist

- [x] Contract deployed on BSC
- [x] Configuration updated
- [x] Dependencies installed
- [x] Code generated
- [x] Build successful
- [ ] The Graph Studio account created
- [ ] Deploy key obtained
- [ ] Subgraph deployed

## 🆘 Need Help?

- See [DEPLOYMENT.md](DEPLOYMENT.md) for troubleshooting
- Check [The Graph Docs](https://thegraph.com/docs/)
- Visit [The Graph Discord](https://discord.gg/graphprotocol)

## 🎯 Next Steps

1. **Deploy**: Follow the Quick Deploy steps above
2. **Monitor**: Check sync progress in The Graph Studio
3. **Test**: Run queries in the Studio playground
4. **Integrate**: Use the generated GraphQL endpoint in your dApp

---

**Contract**: [0xAdEd0510716a00D093b0C77E6a45D92588FD51eE](https://bscscan.com/address/0xAdEd0510716a00D093b0C77E6a45D92588FD51eE)

**Network**: BSC Mainnet (Chain ID: 56)

**Status**: ✅ Ready to Deploy
