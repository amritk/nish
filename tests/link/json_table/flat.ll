%struct.Flat = type { i8*, %struct.nish_array*, i1 }
%struct.JsonDecoder = type { %struct.JsonTokenizer*, i32, i32, i32, i32, i1, i1, i32 }
%struct.JsonTable$$Flat = type { %struct.Flat*, %struct.nish_array*, i32, %struct.nish_array*, i32, %struct.JsonTableWriter* }
%struct.JsonTableWriter = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i64, i64, %struct.JsonTokenizer*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.JsonTokenizer = type { %struct.nish_array*, i64, i64, i64, %struct.nish_array*, %struct.JsonCheckState*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i8, i8 }
%struct.JsonNumber = type { %struct.nish_array*, i32 }
%struct.JsonCoerceDecoder = type { %struct.JsonDecoder*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i1, i64 }
%struct.JsonCheckState = type { i32, %struct.JsonHeldPatterns* }
%struct.JsonHeldPatterns = type {}
%struct.JsonRaw = type { %struct.nish_array*, i32 }
%struct.JsonLimits = type { i32, i32, i32, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%union.tagged = type { i32 }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"name\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"tags\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"done\00" }, align 8

declare void @nish.JsonDecoder.constructor(%struct.JsonDecoder* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef, %struct.JsonLimits* noundef nonnull readonly align 8 dereferenceable(20) nocapture) #0
declare void @nish.JsonDecoder.reset(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare void @nish.JsonDecoder.fail(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.JsonDecoder.wrongType(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonDecoder.valueAt(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #2
declare noundef nonnull align 8 i8* @nish.JsonDecoder.tokenText(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.JsonCheckState* @nish.JsonDecoder.checkState(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #1
declare noundef zeroext i1 @nish.JsonDecoder.takeMultipleOfSteps(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef align 8 %struct.JsonHeldPatterns* @nish.JsonDecoder.heldPatterns(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #2
declare void @nish.JsonDecoder.holdPatterns(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.JsonHeldPatterns* noundef align 8) #1
declare noundef zeroext i1 @nish.JsonDecoder.enumString(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef i32 @nish.JsonDecoder.take(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef i32 @nish.JsonDecoder.keyLength(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #2
declare noundef i32 @nish.JsonDecoder.keyByte(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.JsonDecoder.mapRoom(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare noundef nonnull align 8 i8* @nish.JsonDecoder.key(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 i8* @nish.JsonDecoder.text(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #0
declare void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare void @nish.JsonDecoder.unknownFieldAs(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, i1 noundef zeroext) #0
declare noundef i32 @nish.JsonDecoder.unionTag(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.JsonDecoder.unknownTag(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare noundef zeroext i1 @nish.JsonDecoder.enterUnion(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef i32 @nish.JsonDecoder.unionReread(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #2
declare void @nish.JsonDecoder.tagValue(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.JsonRaw* @nish.JsonDecoder.restRaw(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare void @nish.JsonDecoder.missingField(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #1
declare noundef i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.takeNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.beginArray(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.nextElement(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef i64 @nish.JsonDecoder.integer(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, i64 noundef, i64 noundef, i1 noundef zeroext) #0
declare noundef i32 @nish.JsonDecoder.i32(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef i32 @nish.JsonDecoder.u32(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef i64 @nish.JsonDecoder.i64(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef i64 @nish.JsonDecoder.u64(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare void @nish.JsonDecoder.resetNumber(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.JsonNumber* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.JsonDecoder.number(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.JsonNumber* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare void @nish.JsonDecoder.raw(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.JsonRaw* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef i32 @nish.JsonDecoder.unionKind(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef double @nish.JsonDecoder.f64(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.boolean(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 i8* @nish.JsonDecoder.string(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.i32Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.u32Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.i64Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.u64Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.f64Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.booleanArray(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.stringArray(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.i32ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.u32ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.i64ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.u64ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.f64ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.booleanArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.stringArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.JsonTableWriter* @nish.JsonTable$$Flat.begin(%struct.JsonTable$$Flat* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.JsonTable$$Flat.take(%struct.JsonTable$$Flat* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare void @nish.JsonTableWriter.set(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.JsonTableWriter.flag(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.JsonTableWriter.push(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTableWriter.alloc(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTableWriter.mark(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #2
declare noundef i32 @nish.JsonTableWriter.closeList(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef i32 @nish.JsonTableWriter.openMap(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture) #1
declare noundef zeroext i1 @nish.JsonTableWriter.hasKey(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.JsonTableWriter.entry(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.JsonTableWriter.restLost(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.JsonTableWriter.closeMap(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.JsonTableWriter.text(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.JsonTableWriter.stringSpan(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare void @nish.JsonTableWriter.textSpan(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #0
declare void @nish.JsonTableWriter.rawSpan(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare void @nish.JsonTableWriter.numberSpan(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.JsonNumber* @nish.JsonTableWriter.numberAt(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.JsonTableWriter.count(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonTableWriter.listI32(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonTableWriter.listU32(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonTableWriter.listI64(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonTableWriter.listU64(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonTableWriter.listBoolean(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonTableWriter.listString(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.JsonTableWriter.again(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef zeroext i1 @nish.JsonTableWriter.againCoerce(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef i32 @nish.JsonTableWriter.seal(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonTableWriter.sealCoerce(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.JsonTable$$Flat.constructor(%struct.JsonTable$$Flat* noundef nonnull noalias align 8 dereferenceable(48) nocapture) #1
declare void @nish.JsonTableWriter.constructor(%struct.JsonTableWriter* noundef nonnull noalias align 8 dereferenceable(120) nocapture, i64 noundef, i64 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonTableWriter.room(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i64 noundef) #0
declare noundef i32 @nish.JsonTableWriter.get(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #2
declare void @nish.JsonTableWriter.unload(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.JsonTableWriter.pushed(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #2
declare void @nish.JsonTableWriter.scan(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.JsonTableWriter.index(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.JsonTableWriter.at(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i64 noundef) #2
declare noundef i32 @nish.JsonTableWriter.seenGet(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i64 noundef) #2
declare noundef i64 @nish.JsonTableWriter.seenPlace(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.JsonTableWriter.remember(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.JsonTableWriter.seenPut(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i64 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.JsonTableWriter.widen(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i64 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.JsonTokenizer* @nish.JsonTableWriter.tokenizerAt(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.JsonTableWriter.unescape(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.JsonTableWriter.same(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.JsonTableWriter.hash(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.JsonTableWriter.span(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef i32 @nish.JsonTableWriter.nextHigh(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i64 @nish.JsonTableWriter.pair(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.JsonTableWriter.begin(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.JsonTableWriter.start(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTableWriter.twice(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare void @nish.JsonTableWriter.recount(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #1
declare noundef i32 @nish.JsonTableWriter.size(%struct.JsonTableWriter* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #2
declare noundef i32 @nish.JsonTableWriter.head(%struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.JsonTokenizer.constructor(%struct.JsonTokenizer* noundef nonnull noalias align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef, %struct.JsonLimits* noundef nonnull readonly align 8 dereferenceable(20) nocapture) #0
declare void @nish.JsonTokenizer.reset(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonTokenizer.fail(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonTokenizer.next(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef i32 @nish.JsonTokenizer.emit(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonTokenizer.close(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonTokenizer.open(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonTokenizer.key(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.value(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.literal(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.number(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.numberRefused(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonTokenizer.string(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.escapeCodePoint(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.JsonTokenizer.isText(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #2
declare noundef i32 @nish.JsonTokenizer.stringInto(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.stringLength(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #2
declare noundef zeroext i1 @nish.JsonTokenizer.keyEquals(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.isInteger(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef i64 @nish.JsonTokenizer.numberI64(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.integerScan(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.isU64(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef i64 @nish.JsonTokenizer.numberU64(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.unsignedScan(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.isIntegral(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #3
declare noundef double @nish.JsonTokenizer.numberF64(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #0
declare noundef double @nish.JsonTokenizer.numberWalk(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #0
declare noundef double @nish.JsonTokenizer.numberSlow(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #0
declare void @nish.JsonTokenizer.rewindObject(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #1
declare noundef i32 @nish.JsonTokenizer.skipValue(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare void @nish.JsonNumber.constructor(%struct.JsonNumber* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare noundef nonnull align 8 i8* @nish.JsonNumber.text(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.JsonTokenizer* @nish.JsonNumber.reader(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.JsonNumber.isI64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i64 @nish.JsonNumber.i64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.JsonNumber.isU64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i64 @nish.JsonNumber.u64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef double @nish.JsonNumber.f64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.JsonNumber.setText(%struct.JsonNumber* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.JsonCoerceDecoder.constructor(%struct.JsonCoerceDecoder* noundef nonnull noalias align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef, %struct.JsonLimits* noundef nonnull readonly align 8 dereferenceable(20) nocapture) #0
declare void @nish.JsonCoerceDecoder.reset(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare void @nish.JsonCoerceDecoder.repair(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.JsonCoerceDecoder.logPut(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.JsonCoerceDecoder.logGet(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.JsonCoerceDecoder.repairAt(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare noundef i32 @nish.JsonCoerceDecoder.repairCode(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare noundef i32 @nish.JsonCoerceDecoder.repairKeyword(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare noundef i32 @nish.JsonCoerceDecoder.repairAction(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare noundef i32 @nish.JsonCoerceDecoder.stringShape(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #3
declare noundef i32 @nish.JsonCoerceDecoder.stringFrom(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare noundef i32 @nish.JsonCoerceDecoder.stringEnd(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare noundef double @nish.JsonCoerceDecoder.stringF64(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #0
declare noundef zeroext i1 @nish.JsonCoerceDecoder.whole(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish.JsonCoerceDecoder.integerMiss(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i64 noundef, i64 noundef, i1 noundef zeroext) #0
declare noundef i64 @nish.JsonCoerceDecoder.coerceU64(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef i32 @nish.JsonCoerceDecoder.coerceBoolean(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef) #0
declare noundef i64 @nish.JsonCoerceDecoder.integer(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, i64 noundef, i64 noundef, i1 noundef zeroext) #0
declare noundef i32 @nish.JsonCoerceDecoder.i32(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef i32 @nish.JsonCoerceDecoder.u32(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef i64 @nish.JsonCoerceDecoder.i64(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef i64 @nish.JsonCoerceDecoder.u64(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare void @nish.JsonCoerceDecoder.number(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.JsonNumber* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef double @nish.JsonCoerceDecoder.finite(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, i32 noundef) #1
declare noundef double @nish.JsonCoerceDecoder.f64(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef zeroext i1 @nish.JsonCoerceDecoder.boolean(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef nonnull align 8 i8* @nish.JsonCoerceDecoder.string(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef i32 @nish.JsonCoerceDecoder.coerceMark(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare noundef zeroext i1 @nish.JsonCoerceDecoder.coerceRecover(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef) #0
declare void @nish.JsonCoerceDecoder.coerceDuplicate(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare void @nish.JsonCoerceDecoder.coerceMissing(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #1
declare void @nish.JsonCoerceDecoder.coerceBegin(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #1
declare noundef i32 @nish.JsonCoerceDecoder.coerceFinish(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonCoerceDecoder.i32Array(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonCoerceDecoder.u32Array(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonCoerceDecoder.i64Array(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonCoerceDecoder.u64Array(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonCoerceDecoder.f64Array(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonCoerceDecoder.booleanArray(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonCoerceDecoder.stringArray(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef align 8 %struct.nish_array* @nish.JsonCoerceDecoder.i32ArrayOrNull(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonCoerceDecoder.u32ArrayOrNull(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonCoerceDecoder.i64ArrayOrNull(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonCoerceDecoder.u64ArrayOrNull(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonCoerceDecoder.f64ArrayOrNull(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonCoerceDecoder.booleanArrayOrNull(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonCoerceDecoder.stringArrayOrNull(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef align 8) #0
declare void @nish.JsonCoerceDecoder.stringSpan(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare void @nish.JsonCoerceDecoder.numberSpan(%struct.JsonCoerceDecoder* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.JsonTableWriter* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef i32 @nish.JsonCoerceDecoder.repairsKept(%struct.JsonCoerceDecoder* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare void @nish.JsonCheckState.constructor(%struct.JsonCheckState* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.JsonRaw.constructor(%struct.JsonRaw* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare noundef nonnull align 8 i8* @nish.JsonRaw.text(%struct.JsonRaw* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.JsonRaw.setBytes(%struct.JsonRaw* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #0
declare void @nish.JsonLimits.constructor(%struct.JsonLimits* noundef nonnull noalias align 8 dereferenceable(20) nocapture) #1

define noundef i32 @flat(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(32) %d, %struct.JsonTable$$Flat* noundef nonnull align 8 dereferenceable(48) %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %d, i32 0, i32 0
  %1 = load %struct.JsonTokenizer*, %struct.JsonTokenizer** %0, align 8, !tbaa !6
  %2 = getelementptr inbounds %struct.JsonTokenizer, %struct.JsonTokenizer* %1, i32 0, i32 7
  %3 = load i32, i32* %2, align 4, !tbaa !10
  %4 = call %struct.JsonTableWriter* @nish.JsonTable$$Flat.begin(%struct.JsonTable$$Flat* %out, %struct.JsonDecoder* %d, i32 %3)
  br label %json.run

json.run:
  %5 = call i32 @.json.table.Flat.Flat(%struct.JsonDecoder* %d, %struct.JsonTableWriter* %4)
  %6 = call i1 @nish.JsonTableWriter.again(%struct.JsonTableWriter* %4, %struct.JsonDecoder* %d)
  br i1 %6, label %json.run, label %json.seal

json.seal:
  %7 = call i32 @nish.JsonTableWriter.seal(%struct.JsonTableWriter* %4, %struct.JsonDecoder* %d, i32 1412225857, i32 %5)
  call void @nish.JsonTable$$Flat.take(%struct.JsonTable$$Flat* %out)
  ret i32 %7
}

define internal i32 @.json.table.Flat.Flat(%struct.JsonDecoder* %r, %struct.JsonTableWriter* %w) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  %seen.1 = alloca i1, align 1
  %seen.2 = alloca i1, align 1
  %0 = call i32 @nish.JsonTableWriter.alloc(%struct.JsonTableWriter* %w, i32 4)
  store i1 false, i1* %seen, align 1
  store i1 false, i1* %seen.1, align 1
  store i1 false, i1* %seen.2, align 1
  %1 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %1, label %json.loop, label %json.done

json.loop:
  %2 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %2, label %json.key, label %json.check

json.key:
  %3 = call i32 @nish.JsonDecoder.keyLength(%struct.JsonDecoder* %r)
  switch i32 %3, label %json.unknown [ i32 4, label %json.length ]

json.length:
  %4 = call i32 @nish.JsonDecoder.keyByte(%struct.JsonDecoder* %r, i32 0)
  switch i32 %4, label %json.unknown [ i32 110, label %json.byte i32 116, label %json.byte.1 i32 100, label %json.byte.2 i32 -1, label %json.escaped ]

json.byte:
  %5 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  br i1 %5, label %json.field, label %json.unknown

json.byte.1:
  %6 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  br i1 %6, label %json.field.1, label %json.unknown

json.byte.2:
  %7 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  br i1 %7, label %json.field.2, label %json.unknown

json.escaped:
  %8 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  br i1 %8, label %json.field, label %json.next

json.next:
  %9 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  br i1 %9, label %json.field.1, label %json.next.1

json.next.1:
  %10 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  br i1 %10, label %json.field.2, label %json.unknown

json.field:
  %11 = load i1, i1* %seen, align 1
  br i1 %11, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  call void @nish.JsonTableWriter.stringSpan(%struct.JsonTableWriter* %w, %struct.JsonDecoder* %r)
  %12 = getelementptr inbounds %struct.JsonTableWriter, %struct.JsonTableWriter* %w, i32 0, i32 11
  %13 = load i32, i32* %12, align 4, !tbaa !12
  %14 = getelementptr inbounds %struct.JsonTableWriter, %struct.JsonTableWriter* %w, i32 0, i32 12
  %15 = load i32, i32* %14, align 4, !tbaa !13
  %16 = add i32 %0, 0
  call void @nish.JsonTableWriter.set(%struct.JsonTableWriter* %w, i32 %16, i32 %13)
  %17 = add i32 %0, 1
  call void @nish.JsonTableWriter.set(%struct.JsonTableWriter* %w, i32 %17, i32 %15)
  br label %json.loop

json.field.1:
  %18 = load i1, i1* %seen.1, align 1
  br i1 %18, label %json.duplicate, label %json.take.1

json.take.1:
  store i1 true, i1* %seen.1, align 1
  %19 = call i32 @.json.table.list.Flat.i32(%struct.JsonDecoder* %r, %struct.JsonTableWriter* %w)
  %20 = add i32 %0, 3
  call void @nish.JsonTableWriter.set(%struct.JsonTableWriter* %w, i32 %20, i32 %19)
  br label %json.loop

json.field.2:
  %21 = load i1, i1* %seen.2, align 1
  br i1 %21, label %json.duplicate, label %json.take.2

json.take.2:
  store i1 true, i1* %seen.2, align 1
  %22 = call i1 @nish.JsonDecoder.boolean(%struct.JsonDecoder* %r)
  %23 = add i32 %0, 2
  call void @nish.JsonTableWriter.flag(%struct.JsonTableWriter* %w, i32 %23, i32 1, i1 %22)
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %24 = load i1, i1* %seen, align 1
  br i1 %24, label %json.given, label %json.missing

json.given:
  %25 = load i1, i1* %seen.1, align 1
  br i1 %25, label %json.given.1, label %json.default

json.default:
  %26 = add i32 %0, 3
  call void @nish.JsonTableWriter.set(%struct.JsonTableWriter* %w, i32 %26, i32 0)
  br label %json.given.1

json.given.1:
  %27 = load i1, i1* %seen.2, align 1
  br i1 %27, label %json.given.2, label %json.missing

json.given.2:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret i32 %0
}

define internal i32 @.json.table.list.Flat.i32(%struct.JsonDecoder* %r, %struct.JsonTableWriter* %w) "probe-stack"="inline-asm" {
entry:
  %0 = call i1 @nish.JsonDecoder.beginArray(%struct.JsonDecoder* %r)
  br i1 %0, label %json.open, label %json.none

json.none:
  ret i32 0

json.open:
  %1 = call i32 @nish.JsonTableWriter.mark(%struct.JsonTableWriter* %w)
  br label %json.loop

json.loop:
  %2 = call i1 @nish.JsonDecoder.nextElement(%struct.JsonDecoder* %r)
  br i1 %2, label %json.element, label %json.done

json.element:
  %3 = call i32 @nish.JsonDecoder.i32(%struct.JsonDecoder* %r)
  call void @nish.JsonTableWriter.push(%struct.JsonTableWriter* %w, i32 %3)
  br label %json.loop

json.done:
  %4 = call i32 @nish.JsonTableWriter.closeList(%struct.JsonTableWriter* %w, i32 %1, i1 false, i1 false)
  ret i32 %4
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }

!llvm.module.flags = !{!14, !15, !16, !17, !18}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"i1", !1, i64 0}
!5 = !{!"JsonDecoder", !2, i64 0, !3, i64 8, !3, i64 12, !3, i64 16, !3, i64 20, !4, i64 24, !4, i64 25, !3, i64 28}
!6 = !{!5, !2, i64 0}
!7 = !{!"i64", !1, i64 0}
!8 = !{!"i8", !1, i64 0}
!9 = !{!"JsonTokenizer", !2, i64 0, !7, i64 8, !7, i64 16, !7, i64 24, !2, i64 32, !2, i64 40, !3, i64 48, !3, i64 52, !3, i64 56, !3, i64 60, !3, i64 64, !3, i64 68, !3, i64 72, !3, i64 76, !3, i64 80, !3, i64 84, !3, i64 88, !3, i64 92, !3, i64 96, !3, i64 100, !3, i64 104, !3, i64 108, !3, i64 112, !4, i64 116, !4, i64 117, !8, i64 118, !8, i64 119}
!10 = !{!9, !3, i64 52}
!11 = !{!"JsonTableWriter", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !7, i64 32, !7, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !3, i64 72, !3, i64 76, !3, i64 80, !3, i64 84, !3, i64 88, !3, i64 92, !3, i64 96, !3, i64 100, !3, i64 104, !3, i64 108, !4, i64 112, !4, i64 113, !4, i64 114}
!12 = !{!11, !3, i64 80}
!13 = !{!11, !3, i64 84}
!14 = !{i32 8, !"cf-protection-branch", i32 1}
!15 = !{i32 8, !"cf-protection-return", i32 1}
!16 = !{i32 8, !"branch-target-enforcement", i32 1}
!17 = !{i32 8, !"sign-return-address", i32 1}
!18 = !{i32 4, !"probe-stack", !"inline-asm"}
