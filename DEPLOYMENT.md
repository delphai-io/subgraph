# DelphAI Subgraph Deployment Guide

## Prerequisites

- DelphAI contract deployed on BSC (BNB Smart Chain)
- The Graph Studio account (or local Graph node)
- Graph CLI installed globally: `npm install -g @graphprotocol/graph-cli`

## Current Deployment

**✅ Already configured for BSC mainnet:**

```yaml
network: bsc
address: "0xAdEd0510716a00D093b0C77E6a45D92588FD51eE"
startBlock: 65410659
```

The subgraph is ready to deploy! Skip to Step 2.

## Step 1: Configuration (Already Done)

### 1.1 Contract Address ✅

Already configured in [subgraph.yaml](subgraph.yaml):
- **Address**: `0xAdEd0510716a00D093b0C77E6a45D92588FD51eE`
- **Start Block**: 65410659
- **Network**: BSC (BNB Smart Chain)

You can verify the contract on [BscScan](https://bscscan.com/address/0xAdEd0510716a00D093b0C77E6a45D92588FD51eE)

### 1.2 Network ✅

Network is set to BSC mainnet:

```yaml
network: bsc
```

## Step 2: Test Locally (Optional)

### 2.1 Generate Types

```bash
npm run codegen
```

This generates TypeScript types from:
- GraphQL schema ([schema.graphql](schema.graphql))
- Contract ABI ([abis/DelphAI.json](abis/DelphAI.json))

### 2.2 Build

```bash
npm run build
```

This compiles the AssemblyScript mappings to WebAssembly.

**Expected output:**
```
✔ Compile subgraph
✔ Write compiled subgraph to build/
Build completed: build/subgraph.yaml
```

## Step 3: Deploy to The Graph Studio

### 3.1 Create Subgraph on Studio

1. Go to [The Graph Studio](https://thegraph.com/studio/)
2. Click "Create a Subgraph"
3. Name it `delphai` (or your preferred name)
4. Select "BNB Chain" (BSC) network

### 3.2 Authenticate

Copy your deploy key from the Studio dashboard and run:

```bash
graph auth --studio <YOUR_DEPLOY_KEY>
```

### 3.3 Deploy

```bash
npm run deploy
```

Or manually:

```bash
graph deploy --studio delphai-subgraph
```

**First deployment:**
- You'll be asked for a version label (e.g., `v0.0.1`)
- The subgraph will start syncing

### 3.4 Monitor Deployment

After deployment:
1. Check the Studio dashboard for sync progress
2. Monitor for any indexing errors
3. Once synced, test queries in the playground

## Step 4: Test Queries

### 4.1 Use Studio Playground

In The Graph Studio, go to the Playground tab and test:

```graphql
{
  protocolStats(id: "protocol") {
    totalMarkets
    openMarkets
    resolvedMarkets
  }
}
```

### 4.2 Test Market Queries

After markets are created on-chain:

```graphql
{
  markets(first: 5, orderBy: createdAt, orderDirection: desc) {
    id
    question
    status
    creator {
      id
    }
  }
}
```

See [example-queries.graphql](example-queries.graphql) for more examples.

## Step 5: Publish to Decentralized Network (Optional)

Once tested on Studio:

### 5.1 Publish

```bash
graph publish --studio delphai-subgraph
```

### 5.2 Signal Curation

- Add GRT curation signal to attract indexers
- Higher signal = better indexer performance

## Troubleshooting

### Build Fails

**Error: "Failed to compile"**
- Run `npm run codegen` first
- Check for TypeScript errors in [src/mapping.ts](src/mapping.ts)

**Error: "ABI not found"**
- Ensure [abis/DelphAI.json](abis/DelphAI.json) exists
- Verify the path in [subgraph.yaml](subgraph.yaml)

### Deployment Fails

**Error: "Contract not found"**
- Verify contract address in [subgraph.yaml](subgraph.yaml)
- Ensure contract is deployed on Base Sepolia
- Check network is correct

**Error: "startBlock too low"**
- Update `startBlock` to actual deployment block
- Contract must exist at that block

### Sync Issues

**Subgraph fails to sync:**
- Check indexer logs in Studio
- Verify event signatures match contract
- Ensure ABI is up to date

**No data appearing:**
- Confirm transactions have occurred on-chain
- Check that events are being emitted
- Verify startBlock is correct

### Update ABI

If contract is redeployed or updated:

```bash
# Copy new ABI
cp ../delphai-contracts/out/DelphAI.sol/DelphAI.json abis/

# Regenerate types
npm run codegen

# Rebuild
npm run build

# Deploy new version
npm run deploy
```

## Local Development with Graph Node

### Setup Local Graph Node

```bash
git clone https://github.com/graphprotocol/graph-node
cd graph-node/docker
docker-compose up
```

### Deploy Locally

```bash
# Create subgraph
npm run create-local

# Deploy
npm run deploy-local
```

### Query Local Endpoint

```
http://localhost:8000/subgraphs/name/delphai-subgraph
```

## Version Management

### Update Subgraph

When making changes:

1. Update code/schema
2. Run `npm run codegen`
3. Run `npm run build`
4. Deploy with new version:
   ```bash
   graph deploy --studio delphai-subgraph --version-label v0.0.2
   ```

### Version Naming Convention

- `v0.0.x` - Development/testing
- `v0.x.0` - Beta releases
- `v1.x.0` - Production releases

## Monitoring

### Studio Dashboard

Monitor:
- Sync status and progress
- Query volume
- Indexing errors
- Entity counts

### Subgraph Health

Check health endpoint:
```
https://api.studio.thegraph.com/query/<SUBGRAPH_ID>/health
```

## Production Checklist

Current deployment status:

- [x] Contract deployed on BSC mainnet
- [x] Network set to `bsc` in subgraph.yaml
- [x] Contract address configured (`0xAdEd0510716a00D093b0C77E6a45D92588FD51eE`)
- [x] Start block configured (65410659)
- [ ] Deploy to The Graph Studio
- [ ] Test all queries work correctly
- [ ] No indexing errors
- [ ] Version tagged in git

## Resources

- [The Graph Docs](https://thegraph.com/docs/)
- [AssemblyScript API](https://thegraph.com/docs/en/developing/assemblyscript-api/)
- [Studio Dashboard](https://thegraph.com/studio/)
- [BscScan Explorer](https://bscscan.com/)
- [DelphAI Contract on BscScan](https://bscscan.com/address/0xAdEd0510716a00D093b0C77E6a45D92588FD51eE)

## Support

- DelphAI Docs: https://docs.delphai.io
- The Graph Discord: https://discord.gg/graphprotocol
- GitHub Issues: https://github.com/delphai/delphai-subgraph/issues
