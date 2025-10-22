# DelphAI Subgraph

The Graph subgraph for indexing DelphAI prediction markets on Base Sepolia.

## Overview

This subgraph indexes the DelphAI smart contract, tracking:
- Market creation, resolution, and cancellation
- User statistics and market participation
- Protocol-level statistics
- Fee updates and administrative events

## Entities

### Market
Represents a prediction market with all its data:
- Question and description
- Possible outcomes
- Resolution data, sources, and confidence level
- AI proof (TEE attestation)
- Creator and resolver information
- Timestamps and block numbers

### User
Tracks user statistics:
- Markets created
- Markets resolved
- First and last interaction timestamps

### ProtocolStats
Singleton entity tracking global protocol metrics:
- Total markets (open, resolved, cancelled)
- Current fee and resolver
- Total fees collected

### Events
- `FeeUpdate` - Market creation fee changes
- `ResolverUpdate` - Resolver address changes
- `FeeWithdrawal` - Fee withdrawal events

## Setup

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Graph CLI

### Installation

```bash
npm install
```

### Configuration

Before deploying, update [subgraph.yaml](subgraph.yaml):

1. **Contract Address**: Replace the placeholder address with the actual DelphAI contract address:
   ```yaml
   address: "0xYourContractAddressHere"
   ```

2. **Start Block**: Set the block number where the contract was deployed:
   ```yaml
   startBlock: 12345678
   ```

3. **Network**: Ensure the network is set correctly (currently `base-sepolia`)

## Development

### Generate Types

Generate TypeScript types from the GraphQL schema and ABI:

```bash
npm run codegen
```

### Build

Compile the subgraph:

```bash
npm run build
```

## Deployment

### The Graph Studio

1. Create a new subgraph on [The Graph Studio](https://thegraph.com/studio/)

2. Authenticate:
   ```bash
   graph auth --studio <DEPLOY_KEY>
   ```

3. Deploy:
   ```bash
   npm run deploy
   ```

### Local Graph Node

For local development with a Graph node:

```bash
# Create the subgraph
npm run create-local

# Deploy to local node
npm run deploy-local
```

## Querying

### Example Queries

Get all markets:
```graphql
{
  markets(first: 10, orderBy: createdAt, orderDirection: desc) {
    id
    question
    status
    creator {
      id
      marketsCreated
    }
    possibleOutcomes
    outcome
    createdAt
    resolutionTimestamp
  }
}
```

Get protocol statistics:
```graphql
{
  protocolStats(id: "protocol") {
    totalMarkets
    openMarkets
    resolvedMarkets
    cancelledMarkets
    marketCreationFee
    resolver
    totalFeesCollected
  }
}
```

Get user statistics:
```graphql
{
  user(id: "0x...") {
    marketsCreated
    marketsResolved
    markets {
      id
      question
      status
    }
  }
}
```

Get resolved markets:
```graphql
{
  markets(where: { status: Resolved }) {
    id
    question
    outcome
    outcomeIndex
    resolutionData
    resolutionSources
    resolutionConfidence
    resolvedAt
    resolvedBy
  }
}
```

## Project Structure

```
delphai-subgraph/
├── abis/                   # Contract ABIs
│   └── DelphAI.json
├── src/                    # TypeScript mappings
│   └── mapping.ts
├── generated/              # Auto-generated types (gitignored)
├── build/                  # Compiled subgraph (gitignored)
├── schema.graphql          # GraphQL schema
├── subgraph.yaml          # Subgraph manifest
└── package.json
```

## Contract Events

The subgraph tracks these contract events:

- `MarketCreated` - New market created
- `MarketResolved` - Market resolved by AI
- `MarketCancelled` - Market cancelled
- `FeeUpdated` - Creation fee updated
- `ResolverUpdated` - Resolver address updated
- `FeesWithdrawn` - Fees withdrawn by owner
- `TokensRecovered` - ERC20 tokens recovered

## Network

- **Network**: BSC (BNB Smart Chain)
- **Contract**: DelphAI
- **Address**: `0xAdEd0510716a00D093b0C77E6a45D92588FD51eE`
- **Start Block**: 65410659
- **Chain ID**: 56

## Contributing

Contributions are welcome! Please ensure:
- Code compiles: `npm run build`
- Types are generated: `npm run codegen`
- Schema is valid GraphQL

## License

MIT

## Resources

- [DelphAI Documentation](https://docs.delphai.io)
- [The Graph Documentation](https://thegraph.com/docs/)
- [AssemblyScript Documentation](https://www.assemblyscript.org/)
