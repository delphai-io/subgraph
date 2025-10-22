import { BigInt, Bytes, log } from "@graphprotocol/graph-ts";
import {
  MarketCreated,
  MarketResolved,
  MarketCancelled,
  FeeUpdated,
  ResolverUpdated,
  FeesWithdrawn,
  TokensRecovered,
} from "../generated/DelphAI/DelphAI";
import {
  Market,
  ProtocolStats,
  User,
  FeeUpdate,
  ResolverUpdate,
  FeeWithdrawal,
} from "../generated/schema";

// Constants
const PROTOCOL_STATS_ID = "protocol";
const OUTCOME_NOT_RESOLVED = BigInt.fromI32(-1);

/**
 * Get or create protocol stats singleton
 */
function getOrCreateProtocolStats(): ProtocolStats {
  let stats = ProtocolStats.load(PROTOCOL_STATS_ID);

  if (stats == null) {
    stats = new ProtocolStats(PROTOCOL_STATS_ID);
    stats.totalMarkets = BigInt.fromI32(0);
    stats.openMarkets = BigInt.fromI32(0);
    stats.resolvedMarkets = BigInt.fromI32(0);
    stats.cancelledMarkets = BigInt.fromI32(0);
    stats.marketCreationFee = BigInt.fromI32(0);
    stats.resolver = Bytes.fromHexString("0x0000000000000000000000000000000000000000");
    stats.totalFeesCollected = BigInt.fromI32(0);
    stats.lastUpdated = BigInt.fromI32(0);
    stats.save();
  }

  return stats;
}

/**
 * Get or create user entity
 */
function getOrCreateUser(address: Bytes, timestamp: BigInt): User {
  let user = User.load(address.toHexString());

  if (user == null) {
    user = new User(address.toHexString());
    user.marketsCreated = BigInt.fromI32(0);
    user.marketsResolved = BigInt.fromI32(0);
    user.firstSeen = timestamp;
    user.lastSeen = timestamp;
    user.save();
  } else {
    user.lastSeen = timestamp;
    user.save();
  }

  return user;
}

/**
 * Handle MarketCreated event
 */
export function handleMarketCreated(event: MarketCreated): void {
  let marketId = event.params.marketId.toString();
  let market = new Market(marketId);

  // Update user stats first to ensure User entity exists
  let user = getOrCreateUser(event.params.creator, event.block.timestamp);
  user.marketsCreated = user.marketsCreated.plus(BigInt.fromI32(1));
  user.save();

  // Set market fields
  market.creator = user.id; // Reference to User entity
  market.creatorAddress = event.params.creator;
  market.question = event.params.question;
  market.description = event.params.description;
  market.possibleOutcomes = event.params.possibleOutcomes;
  market.createdAt = event.params.createdAt;
  market.resolutionTimestamp = event.params.resolutionTimestamp;
  market.status = "Open";
  market.outcomeIndex = OUTCOME_NOT_RESOLVED;
  market.outcome = null;
  market.resolutionData = null;
  market.resolutionSources = null;
  market.resolutionConfidence = 0;
  market.proofData = null;
  market.resolvedAt = BigInt.fromI32(0);
  market.resolvedBy = null;
  market.createdAtBlock = event.block.number;
  market.resolvedAtBlock = BigInt.fromI32(0);
  market.createdTxHash = event.transaction.hash;
  market.resolvedTxHash = null;

  market.save();

  // Update protocol stats
  let stats = getOrCreateProtocolStats();
  stats.totalMarkets = stats.totalMarkets.plus(BigInt.fromI32(1));
  stats.openMarkets = stats.openMarkets.plus(BigInt.fromI32(1));
  stats.totalFeesCollected = stats.totalFeesCollected.plus(event.transaction.value);
  stats.lastUpdated = event.block.timestamp;
  stats.save();

  log.info("Market created: {} by {}", [marketId, event.params.creator.toHexString()]);
}

/**
 * Handle MarketResolved event
 */
export function handleMarketResolved(event: MarketResolved): void {
  let marketId = event.params.marketId.toString();
  let market = Market.load(marketId);

  if (market == null) {
    log.error("Market not found: {}", [marketId]);
    return;
  }

  market.status = "Resolved";
  market.outcomeIndex = event.params.outcomeIndex;
  market.outcome = event.params.outcome;
  market.resolutionData = event.params.resolutionData;
  market.resolutionSources = event.params.resolutionSources;
  market.resolutionConfidence = event.params.resolutionConfidence;
  market.proofData = event.params.proofData;
  market.resolvedAt = event.params.resolvedAt;
  market.resolvedBy = event.params.resolver;
  market.resolvedAtBlock = event.block.number;
  market.resolvedTxHash = event.transaction.hash;

  market.save();

  // Update protocol stats
  let stats = getOrCreateProtocolStats();
  stats.openMarkets = stats.openMarkets.minus(BigInt.fromI32(1));
  stats.resolvedMarkets = stats.resolvedMarkets.plus(BigInt.fromI32(1));
  stats.lastUpdated = event.block.timestamp;
  stats.save();

  // Update resolver user stats
  let resolver = getOrCreateUser(event.params.resolver, event.block.timestamp);
  resolver.marketsResolved = resolver.marketsResolved.plus(BigInt.fromI32(1));
  resolver.save();

  log.info("Market resolved: {} with outcome index {}", [
    marketId,
    event.params.outcomeIndex.toString(),
  ]);
}

/**
 * Handle MarketCancelled event
 */
export function handleMarketCancelled(event: MarketCancelled): void {
  let marketId = event.params.marketId.toString();
  let market = Market.load(marketId);

  if (market == null) {
    log.error("Market not found: {}", [marketId]);
    return;
  }

  market.status = "Cancelled";
  market.save();

  // Update protocol stats
  let stats = getOrCreateProtocolStats();
  stats.openMarkets = stats.openMarkets.minus(BigInt.fromI32(1));
  stats.cancelledMarkets = stats.cancelledMarkets.plus(BigInt.fromI32(1));
  stats.lastUpdated = event.block.timestamp;
  stats.save();

  log.info("Market cancelled: {} by {}", [
    marketId,
    event.params.cancelledBy.toHexString(),
  ]);
}

/**
 * Handle FeeUpdated event
 */
export function handleFeeUpdated(event: FeeUpdated): void {
  let id = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let feeUpdate = new FeeUpdate(id);

  feeUpdate.oldFee = event.params.oldFee;
  feeUpdate.newFee = event.params.newFee;
  feeUpdate.timestamp = event.block.timestamp;
  feeUpdate.blockNumber = event.block.number;
  feeUpdate.transactionHash = event.transaction.hash;

  feeUpdate.save();

  // Update protocol stats
  let stats = getOrCreateProtocolStats();
  stats.marketCreationFee = event.params.newFee;
  stats.lastUpdated = event.block.timestamp;
  stats.save();

  log.info("Fee updated from {} to {}", [
    event.params.oldFee.toString(),
    event.params.newFee.toString(),
  ]);
}

/**
 * Handle ResolverUpdated event
 */
export function handleResolverUpdated(event: ResolverUpdated): void {
  let id = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let resolverUpdate = new ResolverUpdate(id);

  resolverUpdate.oldResolver = event.params.oldResolver;
  resolverUpdate.newResolver = event.params.newResolver;
  resolverUpdate.timestamp = event.block.timestamp;
  resolverUpdate.blockNumber = event.block.number;
  resolverUpdate.transactionHash = event.transaction.hash;

  resolverUpdate.save();

  // Update protocol stats
  let stats = getOrCreateProtocolStats();
  stats.resolver = event.params.newResolver;
  stats.lastUpdated = event.block.timestamp;
  stats.save();

  log.info("Resolver updated from {} to {}", [
    event.params.oldResolver.toHexString(),
    event.params.newResolver.toHexString(),
  ]);
}

/**
 * Handle FeesWithdrawn event
 */
export function handleFeesWithdrawn(event: FeesWithdrawn): void {
  let id = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let withdrawal = new FeeWithdrawal(id);

  withdrawal.to = event.params.to;
  withdrawal.amount = event.params.amount;
  withdrawal.timestamp = event.block.timestamp;
  withdrawal.blockNumber = event.block.number;
  withdrawal.transactionHash = event.transaction.hash;

  withdrawal.save();

  log.info("Fees withdrawn: {} to {}", [
    event.params.amount.toString(),
    event.params.to.toHexString(),
  ]);
}

/**
 * Handle TokensRecovered event
 */
export function handleTokensRecovered(event: TokensRecovered): void {
  // We can add a TokenRecovery entity if needed in the future
  log.info("Tokens recovered: {} of token {} to {}", [
    event.params.amount.toString(),
    event.params.token.toHexString(),
    event.params.to.toHexString(),
  ]);
}
