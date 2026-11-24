import protobuf from 'protobufjs';

const PROTO_DEFINITION = `
syntax = "proto3";

package com.upstox.marketdatafeeder.rpc.proto;

enum Type {
  initial_feed = 0;
  live_feed = 1;
}

message MarketDataFeed {
  Type type = 1;
  map<string, Feed> feeds = 2;
  int64 currentTs = 3;
}

message Feed {
  oneof FeedUnion {
    LTPC ltpc = 1;
    FullFeed fullFeed = 2;
  }
}

message LTPC {
  double ltp = 1;
  int64 ltt = 2;
  int64 ltq = 3;
  double cp = 4;
}

message FullFeed {
  MarketFullFeed marketFF = 1;
  IndexFullFeed indexFF = 2;
}

message MarketFullFeed {
  LTPC ltpc = 1;
  MarketLevel marketLevel = 2;
  MarketOHLC marketOHLC = 4;
  double eoi = 5;
}

message IndexFullFeed {
  LTPC ltpc = 1;
  MarketOHLC marketOHLC = 2;
}

message MarketOHLC {
  repeated OHLC ohlc = 1;
}

message OHLC {
  string interval = 1;
  double open = 2;
  double high = 3;
  double low = 4;
  double close = 5;
  int64 volume = 6;
  int64 ts = 7;
}

message MarketLevel {
  repeated Quote bidAskQuote = 1;
}

message Quote {
  int32 bq = 1;
  double bp = 2;
  int32 bno = 3;
  int32 aq = 4;
  double ap = 5;
  int32 ano = 6;
}
`;

export interface DecodedFeedMessage {
  type: number;
  currentTs: number | string;
  feeds: Record<string, DecodedInstrumentFeed>;
}

export interface DecodedInstrumentFeed {
  ltpc?: {
    ltp: number;
    ltt: number | string;
    ltq: number | string;
    cp: number;
  };
  fullFeed?: {
    marketFF?: {
      ltpc?: { ltp: number; ltt: number | string; ltq: number | string; cp: number };
      marketOHLC?: { ohlc?: Array<{ interval: string; open: number; high: number; low: number; close: number; volume: number }> };
      marketLevel?: { bidAskQuote?: Array<{ bq: number; bp: number; aq: number; ap: number }> };
    };
    indexFF?: {
      ltpc?: { ltp: number; ltt: number | string; ltq: number | string; cp: number };
      marketOHLC?: { ohlc?: Array<{ interval: string; open: number; high: number; low: number; close: number; volume: number }> };
    };
  };
}

export class UpstoxProtobufDecoder {
  private static root: protobuf.Root | null = null;
  private static feedType: protobuf.Type | null = null;

  public static initialize(): protobuf.Type {
    if (!this.feedType) {
      this.root = protobuf.parse(PROTO_DEFINITION).root;
      this.feedType = this.root.lookupType('com.upstox.marketdatafeeder.rpc.proto.MarketDataFeed');
    }
    return this.feedType;
  }

  /**
   * Decode binary Protobuf buffer into structured JSON feed
   */
  public static decode(buffer: Uint8Array | Buffer): DecodedFeedMessage {
    const type = this.initialize();
    const message = type.decode(buffer);
    const object = type.toObject(message, {
      longs: Number,
      enums: String,
      bytes: String,
      defaults: true,
      arrays: true,
      objects: true,
    });
    return object as DecodedFeedMessage;
  }

  /**
   * Encode mock message for testing without live connection
   */
  public static encodeMock(data: Partial<DecodedFeedMessage>): Uint8Array {
    const type = this.initialize();
    const errMsg = type.verify(data);
    if (errMsg) {
      throw new Error(`Protobuf verification failed: ${errMsg}`);
    }
    const message = type.create(data);
    return type.encode(message).finish();
  }
}
