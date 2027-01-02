%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i1, i1, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, %struct.Frame*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Routing = type { i1, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Handler*, %struct.UiNode*, %struct.Pace*, double, %struct.Sides*, %struct.Input*, %struct.Handler*, %struct.Handler*, double, double }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Signal$$Theme = type { %struct.Ref$$Theme* }
%struct.Ref$$Theme = type { %struct.Rt*, i32, i32, %struct.Theme* }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.Pace = type { double, double, double, double, double, i1, double, double }
%struct.Sides = type { double, double, double, double }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Cells$$Binding$$TextBuf$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$$TextBuf = type { %struct.UiNode*, i32, %struct.Ref$$TextBuf*, i1 }
%struct.Cells$$Binding$bool$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$bool = type { %struct.UiNode*, i32, %struct.Ref$bool*, i1 }
%struct.Cells$$Binding$f64$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$f64 = type { %struct.UiNode*, i32, %struct.Ref$f64*, i1 }
%struct.Cells$$Binding$i32$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$i32 = type { %struct.UiNode*, i32, %struct.Ref$i32*, i1 }
%struct.Measured = type { double, double, double }
%struct.Frame = type { %struct.UiNode*, double, double, double, double, double, double, double, double, i32, i32, i32, i32, i1 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"justify_content_column_center\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"justify_content_column_center_negative_space\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"justify_content_column_center_negative_space_gap\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"justify_content_column_end\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"justify_content_column_end_negative_space\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"justify_content_column_end_negative_space_gap\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"justify_content_column_end_reverse\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"justify_content_column_flex_end\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"justify_content_column_flex_end_reverse\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"justify_content_column_flex_start\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"justify_content_column_flex_start_reverse\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"justify_content_column_max_height_and_margin\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"justify_content_column_min_height_and_margin\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"justify_content_column_min_height_and_margin_bottom\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"justify_content_column_min_height_and_margin_top\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"justify_content_column_space_around\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"justify_content_column_space_around_negative_space\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"justify_content_column_space_around_negative_space_gap\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"justify_content_column_space_between\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"justify_content_column_space_between_negative_space\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"justify_content_column_space_between_negative_space_gap\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"justify_content_column_space_evenly\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"justify_content_column_space_evenly_negative_space\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"justify_content_column_space_evenly_negative_space_gap\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"justify_content_column_start\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"justify_content_column_start_negative_space\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"justify_content_column_start_negative_space_gap\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"justify_content_column_start_reverse\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"justify_content_min_max\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"justify_content_min_width_with_padding_child_width_greater_than_parent\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [69 x i8] } { i64 68, [69 x i8] c"justify_content_min_width_with_padding_child_width_lower_than_parent\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"justify_content_overflow_min_max\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"justify_content_row_center\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"justify_content_row_flex_end\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"justify_content_row_flex_start\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"justify_content_row_max_width_and_margin\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"justify_content_row_min_width_and_margin\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"justify_content_row_space_around\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"justify_content_row_space_between\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"justify_content_row_space_evenly\00" }, align 8

declare noundef nonnull align 8 dereferenceable(160) %struct.Ui* @fixtures() #0
declare void @show(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(160) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #0
declare noundef align 8 %struct.Scope* @nish.Ui.enterOwner(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Ui.reveal(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.Ui.focusSignal(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$$Theme* @nish.Ui.theme(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Ui.followFocus(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #0
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.font(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxLines(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #1
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onDrag(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onReveal(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #1
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #0
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #1
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #0
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #0
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.shallowPropagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.notify(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.checkDirty(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.callStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.refresh(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.runEffect(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.settleDeps(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.runHandler(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.runBody(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Rt.flush(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #2
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #2
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #1
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #2
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #1
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #1
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Pace.land(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Pace.forget(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture) #1
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #2
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #2
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #2
declare void @nish.Input.constructor(%struct.Input* noundef nonnull noalias align 8 dereferenceable(104), %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Input.hit(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.take(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Input.move(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.press(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.release(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.pointer(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Input.touch(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, i32 noundef, double noundef, double noundef, i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Input.tick(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Input.wheel(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.key(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Input.leave(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Input.drop(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Input.pull(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #1
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #0
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #2
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish_free_arena() #1

define noundef i32 @nish_main() #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %0 = call %struct.Ui* @fixtures()
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %2 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %3 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %2)
  %4 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %3)
  %5 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %4, i32 100)
  %6 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %5, i32 100)
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %8, i32 10)
  %10 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %6, %struct.UiNode* %9)
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %11)
  %13 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %12, i32 10)
  %14 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %10, %struct.UiNode* %13)
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %15)
  %17 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %16, i32 10)
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %17)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [30 x i8] }* @.str.0 to i8*), %struct.UiNode* %18)
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %20)
  %22 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %21, i32 320)
  %23 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %22, i32 320)
  %24 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %23, i32 60)
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %25)
  %27 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %26)
  %28 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %27)
  %29 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %28, i32 10)
  %30 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %31 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %30)
  %32 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %31, double 0x0000000000000000)
  %33 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %32, double 0x4054000000000000)
  %34 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %33, i32 20)
  %35 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %34)
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %36)
  %38 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %37, double 0x0000000000000000)
  %39 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %38, double 0x4054000000000000)
  %40 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %39, i32 20)
  %41 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %35, %struct.UiNode* %40)
  %42 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %43 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %42)
  %44 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %43, double 0x0000000000000000)
  %45 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %44, double 0x4054000000000000)
  %46 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %45, i32 20)
  %47 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %41, %struct.UiNode* %46)
  %48 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %24, %struct.UiNode* %47)
  call void @show(%struct.Ui* %19, i8* bitcast ({ i64, [45 x i8] }* @.str.1 to i8*), %struct.UiNode* %48)
  %49 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %50 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %51 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %50)
  %52 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %51, i32 320)
  %53 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %52, i32 320)
  %54 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %53, i32 60)
  %55 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %56 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %55)
  %57 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %56)
  %58 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %57)
  %59 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %58, i32 10)
  %60 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %59, i32 10)
  %61 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %62 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %61)
  %63 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %62, double 0x0000000000000000)
  %64 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %63, double 0x4054000000000000)
  %65 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %64, i32 20)
  %66 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %60, %struct.UiNode* %65)
  %67 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %68 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %67)
  %69 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %68, double 0x0000000000000000)
  %70 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %69, double 0x4054000000000000)
  %71 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %70, i32 20)
  %72 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %66, %struct.UiNode* %71)
  %73 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %74 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %73)
  %75 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %74, double 0x0000000000000000)
  %76 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %75, double 0x4054000000000000)
  %77 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %76, i32 20)
  %78 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %72, %struct.UiNode* %77)
  %79 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %54, %struct.UiNode* %78)
  call void @show(%struct.Ui* %49, i8* bitcast ({ i64, [49 x i8] }* @.str.2 to i8*), %struct.UiNode* %79)
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %82 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %81)
  %83 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %82)
  %84 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %83, i32 100)
  %85 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %84, i32 100)
  %86 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %87 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %86)
  %88 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %87, i32 10)
  %89 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %85, %struct.UiNode* %88)
  %90 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %91 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %90)
  %92 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %91, i32 10)
  %93 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %89, %struct.UiNode* %92)
  %94 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %95 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %94)
  %96 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %95, i32 10)
  %97 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %93, %struct.UiNode* %96)
  call void @show(%struct.Ui* %80, i8* bitcast ({ i64, [27 x i8] }* @.str.3 to i8*), %struct.UiNode* %97)
  %98 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %99 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %100 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %99)
  %101 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %100, i32 320)
  %102 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %101, i32 320)
  %103 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %102, i32 60)
  %104 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %105 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %104)
  %106 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %105)
  %107 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %106)
  %108 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %107, i32 10)
  %109 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %110 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %109)
  %111 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %110, double 0x0000000000000000)
  %112 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %111, double 0x4054000000000000)
  %113 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %112, i32 20)
  %114 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %108, %struct.UiNode* %113)
  %115 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %116 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %115)
  %117 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %116, double 0x0000000000000000)
  %118 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %117, double 0x4054000000000000)
  %119 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %118, i32 20)
  %120 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %114, %struct.UiNode* %119)
  %121 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %122 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %121)
  %123 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %122, double 0x0000000000000000)
  %124 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %123, double 0x4054000000000000)
  %125 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %124, i32 20)
  %126 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %120, %struct.UiNode* %125)
  %127 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %103, %struct.UiNode* %126)
  call void @show(%struct.Ui* %98, i8* bitcast ({ i64, [42 x i8] }* @.str.4 to i8*), %struct.UiNode* %127)
  %128 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %129 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %130 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %129)
  %131 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %130, i32 320)
  %132 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %131, i32 320)
  %133 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %132, i32 60)
  %134 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %135 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %134)
  %136 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %135)
  %137 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %136)
  %138 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %137, i32 10)
  %139 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %138, i32 10)
  %140 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %141 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %140)
  %142 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %141, double 0x0000000000000000)
  %143 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %142, double 0x4054000000000000)
  %144 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %143, i32 20)
  %145 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %139, %struct.UiNode* %144)
  %146 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %147 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %146)
  %148 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %147, double 0x0000000000000000)
  %149 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %148, double 0x4054000000000000)
  %150 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %149, i32 20)
  %151 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %145, %struct.UiNode* %150)
  %152 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %153 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %152)
  %154 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %153, double 0x0000000000000000)
  %155 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %154, double 0x4054000000000000)
  %156 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %155, i32 20)
  %157 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %151, %struct.UiNode* %156)
  %158 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %133, %struct.UiNode* %157)
  call void @show(%struct.Ui* %128, i8* bitcast ({ i64, [46 x i8] }* @.str.5 to i8*), %struct.UiNode* %158)
  %159 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %160 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %161 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %160)
  %162 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %161)
  %163 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %162, i32 100)
  %164 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %163, i32 100)
  %165 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %166 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %165)
  %167 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %166, i32 10)
  %168 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %164, %struct.UiNode* %167)
  %169 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %170 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %169)
  %171 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %170, i32 10)
  %172 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %168, %struct.UiNode* %171)
  %173 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %174 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %173)
  %175 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %174, i32 10)
  %176 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %172, %struct.UiNode* %175)
  call void @show(%struct.Ui* %159, i8* bitcast ({ i64, [35 x i8] }* @.str.6 to i8*), %struct.UiNode* %176)
  %177 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %178 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %179 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %178)
  %180 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %179)
  %181 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %180, i32 100)
  %182 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %181, i32 100)
  %183 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %184 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %183)
  %185 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %184, i32 10)
  %186 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %182, %struct.UiNode* %185)
  %187 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %188 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %187)
  %189 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %188, i32 10)
  %190 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %186, %struct.UiNode* %189)
  %191 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %192 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %191)
  %193 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %192, i32 10)
  %194 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %190, %struct.UiNode* %193)
  call void @show(%struct.Ui* %177, i8* bitcast ({ i64, [32 x i8] }* @.str.7 to i8*), %struct.UiNode* %194)
  %195 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %196 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %197 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %196)
  %198 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %197)
  %199 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %198)
  %200 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %199, i32 100)
  %201 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %200, i32 100)
  %202 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %203 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %202)
  %204 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %203, i32 10)
  %205 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %201, %struct.UiNode* %204)
  %206 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %207 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %206)
  %208 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %207, i32 10)
  %209 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %205, %struct.UiNode* %208)
  %210 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %211 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %210)
  %212 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %211, i32 10)
  %213 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %209, %struct.UiNode* %212)
  call void @show(%struct.Ui* %195, i8* bitcast ({ i64, [40 x i8] }* @.str.8 to i8*), %struct.UiNode* %213)
  %214 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %215 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %216 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %215)
  %217 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %216)
  %218 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %217, i32 100)
  %219 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %218, i32 100)
  %220 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %221 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %220)
  %222 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %221, i32 10)
  %223 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %219, %struct.UiNode* %222)
  %224 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %225 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %224)
  %226 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %225, i32 10)
  %227 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %223, %struct.UiNode* %226)
  %228 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %229 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %228)
  %230 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %229, i32 10)
  %231 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %227, %struct.UiNode* %230)
  call void @show(%struct.Ui* %214, i8* bitcast ({ i64, [34 x i8] }* @.str.9 to i8*), %struct.UiNode* %231)
  %232 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %233 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %234 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %233)
  %235 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %234)
  %236 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %235)
  %237 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %236, i32 100)
  %238 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %237, i32 100)
  %239 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %240 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %239)
  %241 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %240, i32 10)
  %242 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %238, %struct.UiNode* %241)
  %243 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %244 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %243)
  %245 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %244, i32 10)
  %246 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %242, %struct.UiNode* %245)
  %247 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %248 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %247)
  %249 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %248, i32 10)
  %250 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %246, %struct.UiNode* %249)
  call void @show(%struct.Ui* %232, i8* bitcast ({ i64, [42 x i8] }* @.str.10 to i8*), %struct.UiNode* %250)
  %251 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %252 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %253 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %252)
  %254 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %255 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %254)
  %256 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %255)
  %257 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %256, i32 100)
  %258 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %257, i32 80)
  %259 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %258, i32 100)
  %260 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %261 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %260)
  %262 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %261, i32 20)
  %263 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %262, i32 20)
  %264 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %259, %struct.UiNode* %263)
  %265 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %253, %struct.UiNode* %264)
  call void @show(%struct.Ui* %251, i8* bitcast ({ i64, [45 x i8] }* @.str.11 to i8*), %struct.UiNode* %265)
  %266 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %267 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %268 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %267)
  %269 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %270 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %269)
  %271 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %270)
  %272 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %271, i32 50)
  %273 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %272, i32 100)
  %274 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %275 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %274)
  %276 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %275, i32 20)
  %277 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %276, i32 20)
  %278 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %273, %struct.UiNode* %277)
  %279 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %268, %struct.UiNode* %278)
  call void @show(%struct.Ui* %266, i8* bitcast ({ i64, [45 x i8] }* @.str.12 to i8*), %struct.UiNode* %279)
  %280 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %281 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %282 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %281)
  %283 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %282)
  %284 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %283, i32 50)
  %285 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %286 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %285)
  %287 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %286, i32 20)
  %288 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %287, i32 20)
  %289 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %288, i32 10)
  %290 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %284, %struct.UiNode* %289)
  call void @show(%struct.Ui* %280, i8* bitcast ({ i64, [52 x i8] }* @.str.13 to i8*), %struct.UiNode* %290)
  %291 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %292 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %293 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %292)
  %294 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %293)
  %295 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %294, i32 50)
  %296 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %297 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %296)
  %298 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %297, i32 20)
  %299 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %298, i32 20)
  %300 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %299, i32 10)
  %301 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %295, %struct.UiNode* %300)
  call void @show(%struct.Ui* %291, i8* bitcast ({ i64, [49 x i8] }* @.str.14 to i8*), %struct.UiNode* %301)
  %302 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %303 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %304 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %303)
  %305 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %304)
  %306 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %305, i32 100)
  %307 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %306, i32 100)
  %308 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %309 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %308)
  %310 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %309, i32 10)
  %311 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %307, %struct.UiNode* %310)
  %312 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %313 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %312)
  %314 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %313, i32 10)
  %315 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %311, %struct.UiNode* %314)
  %316 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %317 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %316)
  %318 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %317, i32 10)
  %319 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %315, %struct.UiNode* %318)
  call void @show(%struct.Ui* %302, i8* bitcast ({ i64, [36 x i8] }* @.str.15 to i8*), %struct.UiNode* %319)
  %320 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %321 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %322 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %321)
  %323 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %322, i32 320)
  %324 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %323, i32 320)
  %325 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %324, i32 60)
  %326 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %327 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %326)
  %328 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %327)
  %329 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %328)
  %330 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %329, i32 10)
  %331 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %332 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %331)
  %333 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %332, double 0x0000000000000000)
  %334 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %333, double 0x4054000000000000)
  %335 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %334, i32 20)
  %336 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %330, %struct.UiNode* %335)
  %337 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %338 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %337)
  %339 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %338, double 0x0000000000000000)
  %340 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %339, double 0x4054000000000000)
  %341 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %340, i32 20)
  %342 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %336, %struct.UiNode* %341)
  %343 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %344 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %343)
  %345 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %344, double 0x0000000000000000)
  %346 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %345, double 0x4054000000000000)
  %347 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %346, i32 20)
  %348 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %342, %struct.UiNode* %347)
  %349 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %325, %struct.UiNode* %348)
  call void @show(%struct.Ui* %320, i8* bitcast ({ i64, [51 x i8] }* @.str.16 to i8*), %struct.UiNode* %349)
  %350 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %351 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %352 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %351)
  %353 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %352, i32 320)
  %354 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %353, i32 320)
  %355 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %354, i32 60)
  %356 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %357 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %356)
  %358 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %357)
  %359 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %358)
  %360 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %359, i32 10)
  %361 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %360, i32 10)
  %362 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %363 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %362)
  %364 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %363, double 0x0000000000000000)
  %365 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %364, double 0x4054000000000000)
  %366 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %365, i32 20)
  %367 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %361, %struct.UiNode* %366)
  %368 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %369 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %368)
  %370 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %369, double 0x0000000000000000)
  %371 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %370, double 0x4054000000000000)
  %372 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %371, i32 20)
  %373 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %367, %struct.UiNode* %372)
  %374 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %375 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %374)
  %376 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %375, double 0x0000000000000000)
  %377 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %376, double 0x4054000000000000)
  %378 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %377, i32 20)
  %379 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %373, %struct.UiNode* %378)
  %380 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %355, %struct.UiNode* %379)
  call void @show(%struct.Ui* %350, i8* bitcast ({ i64, [55 x i8] }* @.str.17 to i8*), %struct.UiNode* %380)
  %381 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %382 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %383 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %382)
  %384 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %383)
  %385 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %384, i32 100)
  %386 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %385, i32 100)
  %387 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %388 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %387)
  %389 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %388, i32 10)
  %390 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %386, %struct.UiNode* %389)
  %391 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %392 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %391)
  %393 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %392, i32 10)
  %394 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %390, %struct.UiNode* %393)
  %395 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %396 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %395)
  %397 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %396, i32 10)
  %398 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %394, %struct.UiNode* %397)
  call void @show(%struct.Ui* %381, i8* bitcast ({ i64, [37 x i8] }* @.str.18 to i8*), %struct.UiNode* %398)
  %399 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %400 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %401 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %400)
  %402 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %401, i32 320)
  %403 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %402, i32 320)
  %404 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %403, i32 60)
  %405 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %406 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %405)
  %407 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %406)
  %408 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %407)
  %409 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %408, i32 10)
  %410 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %411 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %410)
  %412 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %411, double 0x0000000000000000)
  %413 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %412, double 0x4054000000000000)
  %414 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %413, i32 20)
  %415 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %409, %struct.UiNode* %414)
  %416 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %417 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %416)
  %418 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %417, double 0x0000000000000000)
  %419 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %418, double 0x4054000000000000)
  %420 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %419, i32 20)
  %421 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %415, %struct.UiNode* %420)
  %422 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %423 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %422)
  %424 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %423, double 0x0000000000000000)
  %425 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %424, double 0x4054000000000000)
  %426 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %425, i32 20)
  %427 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %421, %struct.UiNode* %426)
  %428 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %404, %struct.UiNode* %427)
  call void @show(%struct.Ui* %399, i8* bitcast ({ i64, [52 x i8] }* @.str.19 to i8*), %struct.UiNode* %428)
  %429 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %430 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %431 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %430)
  %432 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %431, i32 320)
  %433 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %432, i32 320)
  %434 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %433, i32 60)
  %435 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %436 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %435)
  %437 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %436)
  %438 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %437)
  %439 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %438, i32 10)
  %440 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %439, i32 10)
  %441 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %442 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %441)
  %443 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %442, double 0x0000000000000000)
  %444 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %443, double 0x4054000000000000)
  %445 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %444, i32 20)
  %446 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %440, %struct.UiNode* %445)
  %447 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %448 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %447)
  %449 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %448, double 0x0000000000000000)
  %450 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %449, double 0x4054000000000000)
  %451 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %450, i32 20)
  %452 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %446, %struct.UiNode* %451)
  %453 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %454 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %453)
  %455 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %454, double 0x0000000000000000)
  %456 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %455, double 0x4054000000000000)
  %457 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %456, i32 20)
  %458 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %452, %struct.UiNode* %457)
  %459 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %434, %struct.UiNode* %458)
  call void @show(%struct.Ui* %429, i8* bitcast ({ i64, [56 x i8] }* @.str.20 to i8*), %struct.UiNode* %459)
  %460 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %461 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %462 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %461)
  %463 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %462)
  %464 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %463, i32 100)
  %465 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %464, i32 100)
  %466 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %467 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %466)
  %468 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %467, i32 10)
  %469 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %465, %struct.UiNode* %468)
  %470 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %471 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %470)
  %472 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %471, i32 10)
  %473 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %469, %struct.UiNode* %472)
  %474 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %475 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %474)
  %476 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %475, i32 10)
  %477 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %473, %struct.UiNode* %476)
  call void @show(%struct.Ui* %460, i8* bitcast ({ i64, [36 x i8] }* @.str.21 to i8*), %struct.UiNode* %477)
  %478 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %479 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %480 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %479)
  %481 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %480, i32 320)
  %482 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %481, i32 320)
  %483 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %482, i32 60)
  %484 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %485 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %484)
  %486 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %485)
  %487 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %486)
  %488 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %487, i32 10)
  %489 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %490 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %489)
  %491 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %490, double 0x0000000000000000)
  %492 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %491, double 0x4054000000000000)
  %493 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %492, i32 20)
  %494 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %488, %struct.UiNode* %493)
  %495 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %496 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %495)
  %497 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %496, double 0x0000000000000000)
  %498 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %497, double 0x4054000000000000)
  %499 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %498, i32 20)
  %500 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %494, %struct.UiNode* %499)
  %501 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %502 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %501)
  %503 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %502, double 0x0000000000000000)
  %504 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %503, double 0x4054000000000000)
  %505 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %504, i32 20)
  %506 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %500, %struct.UiNode* %505)
  %507 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %483, %struct.UiNode* %506)
  call void @show(%struct.Ui* %478, i8* bitcast ({ i64, [51 x i8] }* @.str.22 to i8*), %struct.UiNode* %507)
  %508 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %509 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %510 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %509)
  %511 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %510, i32 320)
  %512 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %511, i32 320)
  %513 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %512, i32 60)
  %514 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %515 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %514)
  %516 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %515)
  %517 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %516)
  %518 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %517, i32 10)
  %519 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %518, i32 10)
  %520 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %521 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %520)
  %522 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %521, double 0x0000000000000000)
  %523 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %522, double 0x4054000000000000)
  %524 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %523, i32 20)
  %525 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %519, %struct.UiNode* %524)
  %526 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %527 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %526)
  %528 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %527, double 0x0000000000000000)
  %529 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %528, double 0x4054000000000000)
  %530 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %529, i32 20)
  %531 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %525, %struct.UiNode* %530)
  %532 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %533 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %532)
  %534 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %533, double 0x0000000000000000)
  %535 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %534, double 0x4054000000000000)
  %536 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %535, i32 20)
  %537 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %531, %struct.UiNode* %536)
  %538 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %513, %struct.UiNode* %537)
  call void @show(%struct.Ui* %508, i8* bitcast ({ i64, [55 x i8] }* @.str.23 to i8*), %struct.UiNode* %538)
  %539 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %540 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %541 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %540)
  %542 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %541)
  %543 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %542, i32 100)
  %544 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %543, i32 100)
  %545 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %546 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %545)
  %547 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %546, i32 10)
  %548 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %544, %struct.UiNode* %547)
  %549 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %550 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %549)
  %551 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %550, i32 10)
  %552 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %548, %struct.UiNode* %551)
  %553 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %554 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %553)
  %555 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %554, i32 10)
  %556 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %552, %struct.UiNode* %555)
  call void @show(%struct.Ui* %539, i8* bitcast ({ i64, [29 x i8] }* @.str.24 to i8*), %struct.UiNode* %556)
  %557 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %558 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %559 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %558)
  %560 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %559, i32 320)
  %561 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %560, i32 320)
  %562 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %561, i32 60)
  %563 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %564 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %563)
  %565 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %564)
  %566 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %565)
  %567 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %566, i32 10)
  %568 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %569 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %568)
  %570 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %569, double 0x0000000000000000)
  %571 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %570, double 0x4054000000000000)
  %572 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %571, i32 20)
  %573 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %567, %struct.UiNode* %572)
  %574 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %575 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %574)
  %576 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %575, double 0x0000000000000000)
  %577 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %576, double 0x4054000000000000)
  %578 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %577, i32 20)
  %579 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %573, %struct.UiNode* %578)
  %580 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %581 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %580)
  %582 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %581, double 0x0000000000000000)
  %583 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %582, double 0x4054000000000000)
  %584 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %583, i32 20)
  %585 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %579, %struct.UiNode* %584)
  %586 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %562, %struct.UiNode* %585)
  call void @show(%struct.Ui* %557, i8* bitcast ({ i64, [44 x i8] }* @.str.25 to i8*), %struct.UiNode* %586)
  %587 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %588 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %589 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %588)
  %590 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %589, i32 320)
  %591 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %590, i32 320)
  %592 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %591, i32 60)
  %593 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %594 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %593)
  %595 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %594)
  %596 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %595)
  %597 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %596, i32 10)
  %598 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %597, i32 10)
  %599 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %600 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %599)
  %601 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %600, double 0x0000000000000000)
  %602 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %601, double 0x4054000000000000)
  %603 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %602, i32 20)
  %604 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %598, %struct.UiNode* %603)
  %605 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %606 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %605)
  %607 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %606, double 0x0000000000000000)
  %608 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %607, double 0x4054000000000000)
  %609 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %608, i32 20)
  %610 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %604, %struct.UiNode* %609)
  %611 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %612 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %611)
  %613 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %612, double 0x0000000000000000)
  %614 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %613, double 0x4054000000000000)
  %615 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %614, i32 20)
  %616 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %610, %struct.UiNode* %615)
  %617 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %592, %struct.UiNode* %616)
  call void @show(%struct.Ui* %587, i8* bitcast ({ i64, [48 x i8] }* @.str.26 to i8*), %struct.UiNode* %617)
  %618 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %619 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %620 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %619)
  %621 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %620)
  %622 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %621)
  %623 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %622, i32 100)
  %624 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %623, i32 100)
  %625 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %626 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %625)
  %627 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %626, i32 10)
  %628 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %624, %struct.UiNode* %627)
  %629 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %630 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %629)
  %631 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %630, i32 10)
  %632 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %628, %struct.UiNode* %631)
  %633 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %634 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %633)
  %635 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %634, i32 10)
  %636 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %632, %struct.UiNode* %635)
  call void @show(%struct.Ui* %618, i8* bitcast ({ i64, [37 x i8] }* @.str.27 to i8*), %struct.UiNode* %636)
  %637 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %638 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %639 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %638)
  %640 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %639)
  %641 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %640, i32 100)
  %642 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %641, i32 100)
  %643 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %642, i32 200)
  %644 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %645 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %644)
  %646 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %645, i32 60)
  %647 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %646, i32 60)
  %648 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %643, %struct.UiNode* %647)
  call void @show(%struct.Ui* %637, i8* bitcast ({ i64, [24 x i8] }* @.str.28 to i8*), %struct.UiNode* %648)
  %649 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %650 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %651 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %650)
  %652 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %651)
  %653 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %652, i32 1000)
  %654 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %653, i32 1584)
  %655 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %656 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %655)
  %657 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %656)
  %658 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %659 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %658)
  %660 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %659)
  %661 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %660)
  %662 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %661, i32 400)
  %663 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %662, i32 100)
  %664 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %663, i32 100)
  %665 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %666 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %665)
  %667 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %666)
  %668 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %667, i32 300)
  %669 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %668, i32 100)
  %670 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %664, %struct.UiNode* %669)
  %671 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %657, %struct.UiNode* %670)
  %672 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %654, %struct.UiNode* %671)
  call void @show(%struct.Ui* %649, i8* bitcast ({ i64, [71 x i8] }* @.str.29 to i8*), %struct.UiNode* %672)
  %673 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %674 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %675 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %674)
  %676 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %675)
  %677 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %676, i32 1080)
  %678 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %677, i32 1584)
  %679 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %680 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %679)
  %681 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %680)
  %682 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %683 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %682)
  %684 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %683)
  %685 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %684)
  %686 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %685, i32 400)
  %687 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %686, i32 100)
  %688 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %687, i32 100)
  %689 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %690 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %689)
  %691 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %690)
  %692 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %691, i32 199)
  %693 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %692, i32 100)
  %694 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %688, %struct.UiNode* %693)
  %695 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %681, %struct.UiNode* %694)
  %696 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %678, %struct.UiNode* %695)
  call void @show(%struct.Ui* %673, i8* bitcast ({ i64, [69 x i8] }* @.str.30 to i8*), %struct.UiNode* %696)
  %697 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %698 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %699 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %698)
  %700 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %699)
  %701 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %700, i32 100)
  %702 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %701, i32 110)
  %703 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %704 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %703)
  %705 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %704, double 0x0000000000000000)
  %706 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %705, i32 50)
  %707 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %706, i32 50)
  %708 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %702, %struct.UiNode* %707)
  %709 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %710 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %709)
  %711 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %710, double 0x0000000000000000)
  %712 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %711, i32 50)
  %713 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %712, i32 50)
  %714 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %708, %struct.UiNode* %713)
  %715 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %716 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %715)
  %717 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %716, double 0x0000000000000000)
  %718 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %717, i32 50)
  %719 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %718, i32 50)
  %720 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %714, %struct.UiNode* %719)
  call void @show(%struct.Ui* %697, i8* bitcast ({ i64, [33 x i8] }* @.str.31 to i8*), %struct.UiNode* %720)
  %721 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %722 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %723 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %722)
  %724 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %723)
  %725 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %724, i32 100)
  %726 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %725, i32 100)
  %727 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %728 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %727)
  %729 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %728, i32 10)
  %730 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %726, %struct.UiNode* %729)
  %731 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %732 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %731)
  %733 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %732, i32 10)
  %734 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %730, %struct.UiNode* %733)
  %735 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %736 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %735)
  %737 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %736, i32 10)
  %738 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %734, %struct.UiNode* %737)
  call void @show(%struct.Ui* %721, i8* bitcast ({ i64, [27 x i8] }* @.str.32 to i8*), %struct.UiNode* %738)
  %739 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %740 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %741 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %740)
  %742 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %741)
  %743 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %742, i32 100)
  %744 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %743, i32 100)
  %745 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %746 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %745)
  %747 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %746, i32 10)
  %748 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %744, %struct.UiNode* %747)
  %749 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %750 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %749)
  %751 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %750, i32 10)
  %752 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %748, %struct.UiNode* %751)
  %753 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %754 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %753)
  %755 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %754, i32 10)
  %756 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %752, %struct.UiNode* %755)
  call void @show(%struct.Ui* %739, i8* bitcast ({ i64, [29 x i8] }* @.str.33 to i8*), %struct.UiNode* %756)
  %757 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %758 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %759 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %758)
  %760 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %759)
  %761 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %760, i32 100)
  %762 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %761, i32 100)
  %763 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %764 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %763)
  %765 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %764, i32 10)
  %766 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %762, %struct.UiNode* %765)
  %767 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %768 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %767)
  %769 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %768, i32 10)
  %770 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %766, %struct.UiNode* %769)
  %771 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %772 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %771)
  %773 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %772, i32 10)
  %774 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %770, %struct.UiNode* %773)
  call void @show(%struct.Ui* %757, i8* bitcast ({ i64, [31 x i8] }* @.str.34 to i8*), %struct.UiNode* %774)
  %775 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %776 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %777 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %776)
  %778 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %777)
  %779 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %778, i32 100)
  %780 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %779, i32 80)
  %781 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %782 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %781)
  %783 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %782, i32 20)
  %784 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %783, i32 20)
  %785 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %784, i32 100)
  %786 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %780, %struct.UiNode* %785)
  call void @show(%struct.Ui* %775, i8* bitcast ({ i64, [41 x i8] }* @.str.35 to i8*), %struct.UiNode* %786)
  %787 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %788 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %789 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %788)
  %790 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %789)
  %791 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %790, i32 50)
  %792 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %793 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %792)
  %794 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %793, i32 20)
  %795 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %794, i32 20)
  %796 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %795, i32 10)
  %797 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %791, %struct.UiNode* %796)
  call void @show(%struct.Ui* %787, i8* bitcast ({ i64, [41 x i8] }* @.str.36 to i8*), %struct.UiNode* %797)
  %798 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %799 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %800 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %799)
  %801 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %800)
  %802 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %801, i32 100)
  %803 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %802, i32 100)
  %804 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %805 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %804)
  %806 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %805, i32 10)
  %807 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %803, %struct.UiNode* %806)
  %808 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %809 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %808)
  %810 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %809, i32 10)
  %811 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %807, %struct.UiNode* %810)
  %812 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %813 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %812)
  %814 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %813, i32 10)
  %815 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %811, %struct.UiNode* %814)
  call void @show(%struct.Ui* %798, i8* bitcast ({ i64, [33 x i8] }* @.str.37 to i8*), %struct.UiNode* %815)
  %816 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %817 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %818 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %817)
  %819 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %818)
  %820 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %819, i32 100)
  %821 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %820, i32 100)
  %822 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %823 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %822)
  %824 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %823, i32 10)
  %825 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %821, %struct.UiNode* %824)
  %826 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %827 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %826)
  %828 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %827, i32 10)
  %829 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %825, %struct.UiNode* %828)
  %830 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %831 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %830)
  %832 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %831, i32 10)
  %833 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %829, %struct.UiNode* %832)
  call void @show(%struct.Ui* %816, i8* bitcast ({ i64, [34 x i8] }* @.str.38 to i8*), %struct.UiNode* %833)
  %834 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %835 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %836 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %835)
  %837 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %836)
  %838 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %837, i32 100)
  %839 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %838, i32 100)
  %840 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %841 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %840)
  %842 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %841, i32 10)
  %843 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %839, %struct.UiNode* %842)
  %844 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %845 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %844)
  %846 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %845, i32 10)
  %847 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %843, %struct.UiNode* %846)
  %848 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %849 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %848)
  %850 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %849, i32 10)
  %851 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %847, %struct.UiNode* %850)
  call void @show(%struct.Ui* %834, i8* bitcast ({ i64, [33 x i8] }* @.str.39 to i8*), %struct.UiNode* %851)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
