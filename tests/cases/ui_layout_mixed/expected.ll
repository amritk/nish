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

@.str.0 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"android_news_feed\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"bevy_issue_10343_flex\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"bevy_issue_16304\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"bevy_issue_7976_3_level\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"bevy_issue_7976_4_level\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"bevy_issue_7976_reduced\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"bevy_issue_8017\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"bevy_issue_8017_reduced\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"bevy_issue_8082\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"bevy_issue_8082_percent\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"bevy_issue_9530\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [585 x i8] } { i64 584, [585 x i8] c"HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"bevy_issue_9530_reduced2\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"HH HH HH HH HH HH HH HH\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"bevy_issue_9530_reduced3\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"bevy_issue_9530_reduced4\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"bevy_issue_9530_reduced\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"HH HH HH HH\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"child_min_max_width_flexing\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"child_with_padding_align_end\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"container_with_unsized_child\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"nested_overflowing_child\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"nested_overflowing_child_in_constraint_parent\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"only_shrinkable_item_with_flex_basis_zero\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"overflow_cross_axis\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"overflow_main_axis\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"overflow_main_axis_shrink_visible\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"HHHHHHHHHH\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"overflow_scroll_main_axis_justify_content_end\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"parent_wrap_child_size_overflowing_parent\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"simple_child\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"single_flex_child_after_absolute_child\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"taffy_issue_696_min_height\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"taffy_issue_937_column_gap_margin_auto_3_items_no_flex_grow\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"taffy_issue_937_column_gap_margin_auto_5_items\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"taffy_issue_937_column_gap_margin_auto\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"taffy_issue_937_row_gap_margin_auto_3_items_no_flex_grow\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"taffy_issue_937_row_gap_margin_auto_5_items\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"taffy_issue_937_row_gap_margin_auto\00" }, align 8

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
  %4 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %3)
  %5 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %4, double 0x0000000000000000)
  %6 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %5, i32 1080)
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %7)
  %9 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %8, double 0x0000000000000000)
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %10)
  %12 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %11)
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %14)
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %16)
  %18 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %17)
  %19 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %18)
  %20 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %19, i32 36)
  %21 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %20, i32 24)
  %22 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %23 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %22)
  %24 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %23)
  %25 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %24, double 0x0000000000000000)
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %26)
  %28 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %27)
  %29 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %28, double 0x0000000000000000)
  %30 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %29, i32 120)
  %31 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %30, i32 120)
  %32 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %25, %struct.UiNode* %31)
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %21, %struct.UiNode* %32)
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %34)
  %36 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %35)
  %37 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %36, i32 36)
  %38 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %37, i32 21)
  %39 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %38, i32 36)
  %40 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %39, i32 18)
  %41 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %40, i32 36)
  %42 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %43 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %42)
  %44 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %43)
  %45 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %41, %struct.UiNode* %44)
  %46 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %47 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %46)
  %48 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %47)
  %49 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %45, %struct.UiNode* %48)
  %50 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %33, %struct.UiNode* %49)
  %51 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %15, %struct.UiNode* %50)
  %52 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %12, %struct.UiNode* %51)
  %53 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %54 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %53)
  %55 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %54)
  %56 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %57 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %56)
  %58 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %57)
  %59 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %58)
  %60 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %59, i32 174)
  %61 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %60, i32 24)
  %62 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %63 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %62)
  %64 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %63)
  %65 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %64, double 0x0000000000000000)
  %66 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %67 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %66)
  %68 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %67)
  %69 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %68, double 0x0000000000000000)
  %70 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %69, i32 72)
  %71 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %70, i32 72)
  %72 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %65, %struct.UiNode* %71)
  %73 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %61, %struct.UiNode* %72)
  %74 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %75 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %74)
  %76 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %75)
  %77 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %76, i32 36)
  %78 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %77, i32 21)
  %79 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %78, i32 36)
  %80 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %79, i32 18)
  %81 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %80, i32 36)
  %82 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %83 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %82)
  %84 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %83)
  %85 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %81, %struct.UiNode* %84)
  %86 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %87 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %86)
  %88 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %87)
  %89 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %85, %struct.UiNode* %88)
  %90 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %73, %struct.UiNode* %89)
  %91 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %55, %struct.UiNode* %90)
  %92 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %52, %struct.UiNode* %91)
  %93 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %9, %struct.UiNode* %92)
  %94 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %6, %struct.UiNode* %93)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [18 x i8] }* @.str.0 to i8*), %struct.UiNode* %94)
  %95 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %96 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %97 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %96)
  %98 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %97)
  %99 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %98, i32 100)
  %100 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %99, i32 100)
  %101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %102 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %101)
  %103 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %104 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %103)
  %105 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %104, i32 200)
  %106 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %105, i32 200)
  %107 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %106, i32 5)
  %108 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %109 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %108)
  %110 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %107, %struct.UiNode* %109)
  %111 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %102, %struct.UiNode* %110)
  %112 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %100, %struct.UiNode* %111)
  call void @show(%struct.Ui* %95, i8* bitcast ({ i64, [22 x i8] }* @.str.1 to i8*), %struct.UiNode* %112)
  %113 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %114 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %115 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %114)
  %116 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %117 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %116)
  %118 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %117, i32 50)
  %119 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %120 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %119)
  %121 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %120)
  %122 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %121, i32 50)
  %123 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %122, i32 10)
  %124 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %125 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %124)
  %126 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %125, i32 20)
  %127 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %126, i32 40)
  %128 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %123, %struct.UiNode* %127)
  %129 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %130 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %129)
  %131 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %130, i32 20)
  %132 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %131, i32 40)
  %133 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %128, %struct.UiNode* %132)
  %134 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %118, %struct.UiNode* %133)
  %135 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %115, %struct.UiNode* %134)
  call void @show(%struct.Ui* %113, i8* bitcast ({ i64, [17 x i8] }* @.str.2 to i8*), %struct.UiNode* %135)
  %136 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %137 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %138 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %137)
  %139 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %138)
  %140 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %139, i32 200)
  %141 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %140, i32 200)
  %142 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %143 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %142)
  %144 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %143, i32 40)
  %145 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %144, i32 40)
  %146 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %145, i32 5)
  %147 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %146, i32 5)
  %148 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %149 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %148)
  %150 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %149, double 0x4059000000000000)
  %151 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %150, double 0x4059000000000000)
  %152 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %151, i32 5)
  %153 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %147, %struct.UiNode* %152)
  %154 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %141, %struct.UiNode* %153)
  call void @show(%struct.Ui* %136, i8* bitcast ({ i64, [24 x i8] }* @.str.3 to i8*), %struct.UiNode* %154)
  %155 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %156 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %157 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %156)
  %158 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %157)
  %159 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %158, i32 200)
  %160 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %159, i32 200)
  %161 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %162 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %161)
  %163 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %162, i32 40)
  %164 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %163, i32 40)
  %165 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %164, i32 5)
  %166 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %165, i32 5)
  %167 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %168 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %167)
  %169 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %168, double 0x4059000000000000)
  %170 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %169, double 0x4059000000000000)
  %171 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %170, i32 5)
  %172 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %173 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %172)
  %174 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %171, %struct.UiNode* %173)
  %175 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %166, %struct.UiNode* %174)
  %176 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %160, %struct.UiNode* %175)
  call void @show(%struct.Ui* %155, i8* bitcast ({ i64, [24 x i8] }* @.str.4 to i8*), %struct.UiNode* %176)
  %177 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %178 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %179 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %178)
  %180 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %179)
  %181 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %180, i32 200)
  %182 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %183 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %182)
  %184 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %183, i32 40)
  %185 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %181, %struct.UiNode* %184)
  call void @show(%struct.Ui* %177, i8* bitcast ({ i64, [24 x i8] }* @.str.5 to i8*), %struct.UiNode* %185)
  %186 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %187 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %188 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %187)
  %189 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %188, i32 400)
  %190 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %189, i32 400)
  %191 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %190, i32 8)
  %192 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %191, i32 8)
  %193 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %194 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %193)
  %195 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %194, double 0x4059000000000000)
  %196 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %195, double 0x4049000000000000)
  %197 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %196, i32 8)
  %198 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %199 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %198)
  %200 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %199, double 0x4059000000000000)
  %201 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %200, double 0x4059000000000000)
  %202 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %197, %struct.UiNode* %201)
  %203 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %204 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %203)
  %205 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %204, double 0x4059000000000000)
  %206 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %205, double 0x4059000000000000)
  %207 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %202, %struct.UiNode* %206)
  %208 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %192, %struct.UiNode* %207)
  %209 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %210 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %209)
  %211 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %210, double 0x4059000000000000)
  %212 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %211, double 0x4049000000000000)
  %213 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %212, i32 8)
  %214 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %215 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %214)
  %216 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %215, double 0x4059000000000000)
  %217 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %216, double 0x4059000000000000)
  %218 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %213, %struct.UiNode* %217)
  %219 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %220 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %219)
  %221 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %220, double 0x4059000000000000)
  %222 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %221, double 0x4059000000000000)
  %223 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %218, %struct.UiNode* %222)
  %224 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %208, %struct.UiNode* %223)
  call void @show(%struct.Ui* %186, i8* bitcast ({ i64, [16 x i8] }* @.str.6 to i8*), %struct.UiNode* %224)
  %225 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %226 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %227 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %226)
  %228 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %227, i32 200)
  %229 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %228, i32 400)
  %230 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %229, i32 8)
  %231 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %232 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %231)
  %233 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %232, double 0x4049000000000000)
  %234 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %235 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %234)
  %236 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %233, %struct.UiNode* %235)
  %237 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %230, %struct.UiNode* %236)
  %238 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %239 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %238)
  %240 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %239, double 0x4049000000000000)
  %241 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %242 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %241)
  %243 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %240, %struct.UiNode* %242)
  %244 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %237, %struct.UiNode* %243)
  call void @show(%struct.Ui* %225, i8* bitcast ({ i64, [24 x i8] }* @.str.7 to i8*), %struct.UiNode* %244)
  %245 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %246 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %247 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %246)
  %248 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %247)
  %249 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %248)
  %250 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %249)
  %251 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %250, i32 200)
  %252 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %251, i32 400)
  %253 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %254 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %253)
  %255 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %254)
  %256 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %255)
  %257 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %256)
  %258 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %257)
  %259 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %260 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %259)
  %261 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %260, i32 50)
  %262 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %261, i32 50)
  %263 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %262, i32 10)
  %264 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %258, %struct.UiNode* %263)
  %265 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %266 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %265)
  %267 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %266, i32 50)
  %268 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %267, i32 50)
  %269 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %268, i32 10)
  %270 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %264, %struct.UiNode* %269)
  %271 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %272 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %271)
  %273 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %272, i32 50)
  %274 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %273, i32 50)
  %275 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %274, i32 10)
  %276 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %270, %struct.UiNode* %275)
  %277 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %278 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %277)
  %279 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %278, i32 50)
  %280 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %279, i32 50)
  %281 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %280, i32 10)
  %282 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %276, %struct.UiNode* %281)
  %283 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %252, %struct.UiNode* %282)
  call void @show(%struct.Ui* %245, i8* bitcast ({ i64, [16 x i8] }* @.str.8 to i8*), %struct.UiNode* %283)
  %284 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %285 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %286 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %285)
  %287 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %286)
  %288 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %287)
  %289 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %288)
  %290 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %289, i32 200)
  %291 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %290, i32 400)
  %292 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %293 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %292)
  %294 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %293)
  %295 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %294)
  %296 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %295)
  %297 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %296)
  %298 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %297, double 0x4049000000000000)
  %299 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %300 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %299)
  %301 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %300, i32 50)
  %302 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %301, i32 50)
  %303 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %298, %struct.UiNode* %302)
  %304 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %305 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %304)
  %306 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %305, i32 50)
  %307 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %306, i32 50)
  %308 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %303, %struct.UiNode* %307)
  %309 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %310 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %309)
  %311 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %310, i32 50)
  %312 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %311, i32 50)
  %313 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %308, %struct.UiNode* %312)
  %314 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %315 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %314)
  %316 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %315, i32 50)
  %317 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %316, i32 50)
  %318 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %313, %struct.UiNode* %317)
  %319 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %291, %struct.UiNode* %318)
  call void @show(%struct.Ui* %284, i8* bitcast ({ i64, [24 x i8] }* @.str.9 to i8*), %struct.UiNode* %319)
  %320 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %321 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %322 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %321)
  %323 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %322)
  %324 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %323)
  %325 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %324, i32 300)
  %326 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %325, i32 300)
  %327 = call %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* %326)
  %328 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %329 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %328)
  %330 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %329, double 0x4059000000000000)
  %331 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %330, i32 20)
  %332 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %327, %struct.UiNode* %331)
  %333 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %334 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %333)
  %335 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %334, double 0x3FF0000000000000)
  %336 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %335, double 0x4059000000000000)
  %337 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %336, i32 20)
  %338 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %337, i32 20)
  %339 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %340 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %339)
  %341 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %340, double 0x4059000000000000)
  %342 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %341, i32 50)
  %343 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %338, %struct.UiNode* %342)
  %344 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %345 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %344, i8* bitcast ({ i64, [585 x i8] }* @.str.11 to i8*))
  %346 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %345)
  %347 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %346)
  %348 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %347)
  %349 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %348, double 0x3FF0000000000000)
  %350 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %349, i32 20)
  %351 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %343, %struct.UiNode* %350)
  %352 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %353 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %352)
  %354 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %353, double 0x4059000000000000)
  %355 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %354, i32 50)
  %356 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %351, %struct.UiNode* %355)
  %357 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %332, %struct.UiNode* %356)
  call void @show(%struct.Ui* %320, i8* bitcast ({ i64, [16 x i8] }* @.str.10 to i8*), %struct.UiNode* %357)
  %358 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %359 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %360 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %359)
  %361 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %362 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %361)
  %363 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %362, double 0x3FF0000000000000)
  %364 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %363, i32 80)
  %365 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %364, i32 20)
  %366 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %365, i32 0)
  %367 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %366, i32 20)
  %368 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %367, i32 0)
  %369 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %370 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %369, i8* bitcast ({ i64, [24 x i8] }* @.str.13 to i8*))
  %371 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %370, double 0x3FF0000000000000)
  %372 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %368, %struct.UiNode* %371)
  %373 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %360, %struct.UiNode* %372)
  call void @show(%struct.Ui* %358, i8* bitcast ({ i64, [25 x i8] }* @.str.12 to i8*), %struct.UiNode* %373)
  %374 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %375 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %376 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %375)
  %377 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %376, i32 80)
  %378 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %379 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %378, i8* bitcast ({ i64, [24 x i8] }* @.str.13 to i8*))
  %380 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %379, double 0x3FF0000000000000)
  %381 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %380, i32 20)
  %382 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %381, i32 0)
  %383 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %382, i32 20)
  %384 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %383, i32 0)
  %385 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %377, %struct.UiNode* %384)
  call void @show(%struct.Ui* %374, i8* bitcast ({ i64, [25 x i8] }* @.str.14 to i8*), %struct.UiNode* %385)
  %386 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %387 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %388 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %387)
  %389 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %388, i32 80)
  %390 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %391 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %390, i8* bitcast ({ i64, [24 x i8] }* @.str.13 to i8*))
  %392 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %391, i32 20)
  %393 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %389, %struct.UiNode* %392)
  call void @show(%struct.Ui* %386, i8* bitcast ({ i64, [25 x i8] }* @.str.15 to i8*), %struct.UiNode* %393)
  %394 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %395 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %396 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %395)
  %397 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %396, i32 40)
  %398 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %399 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %398)
  %400 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %399, double 0x3FF0000000000000)
  %401 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %402 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %401, i8* bitcast ({ i64, [12 x i8] }* @.str.17 to i8*))
  %403 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %402, double 0x3FF0000000000000)
  %404 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %400, %struct.UiNode* %403)
  %405 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %397, %struct.UiNode* %404)
  call void @show(%struct.Ui* %394, i8* bitcast ({ i64, [24 x i8] }* @.str.16 to i8*), %struct.UiNode* %405)
  %406 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %407 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %408 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %407)
  %409 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %408)
  %410 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %409, i32 120)
  %411 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %410, i32 50)
  %412 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %413 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %412)
  %414 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %413, double 0x3FF0000000000000)
  %415 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %414, double 0x0000000000000000)
  %416 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %415, i32 0)
  %417 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %416, i32 60)
  %418 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %411, %struct.UiNode* %417)
  %419 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %420 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %419)
  %421 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %420, double 0x3FF0000000000000)
  %422 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %421, double 0x0000000000000000)
  %423 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %422, double 0x4049000000000000)
  %424 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %423, i32 20)
  %425 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %418, %struct.UiNode* %424)
  call void @show(%struct.Ui* %406, i8* bitcast ({ i64, [28 x i8] }* @.str.18 to i8*), %struct.UiNode* %425)
  %426 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %427 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %428 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %427)
  %429 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %428)
  %430 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %429)
  %431 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %430, i32 200)
  %432 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %431, i32 200)
  %433 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %434 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %433)
  %435 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %434, i32 100)
  %436 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %435, i32 100)
  %437 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %436, i32 20)
  %438 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %432, %struct.UiNode* %437)
  call void @show(%struct.Ui* %426, i8* bitcast ({ i64, [29 x i8] }* @.str.19 to i8*), %struct.UiNode* %438)
  %439 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %440 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %441 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %440)
  %442 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %441, i32 100)
  %443 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %442, i32 100)
  %444 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %445 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %444)
  %446 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %443, %struct.UiNode* %445)
  call void @show(%struct.Ui* %439, i8* bitcast ({ i64, [29 x i8] }* @.str.20 to i8*), %struct.UiNode* %446)
  %447 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %448 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %449 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %448)
  %450 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %449, i32 100)
  %451 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %450, i32 100)
  %452 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %453 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %452)
  %454 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %455 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %454)
  %456 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %455, i32 200)
  %457 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %456, i32 200)
  %458 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %453, %struct.UiNode* %457)
  %459 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %451, %struct.UiNode* %458)
  call void @show(%struct.Ui* %447, i8* bitcast ({ i64, [25 x i8] }* @.str.21 to i8*), %struct.UiNode* %459)
  %460 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %461 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %462 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %461)
  %463 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %462, i32 100)
  %464 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %463, i32 100)
  %465 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %466 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %465)
  %467 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %466, i32 100)
  %468 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %467, i32 100)
  %469 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %470 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %469)
  %471 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %470, i32 200)
  %472 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %471, i32 200)
  %473 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %468, %struct.UiNode* %472)
  %474 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %464, %struct.UiNode* %473)
  call void @show(%struct.Ui* %460, i8* bitcast ({ i64, [46 x i8] }* @.str.22 to i8*), %struct.UiNode* %474)
  %475 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %476 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %477 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %476)
  %478 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %477, i32 480)
  %479 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %478, i32 764)
  %480 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %481 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %480)
  %482 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %481, i32 0)
  %483 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %479, %struct.UiNode* %482)
  %484 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %485 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %484)
  %486 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %485, double 0x0000000000000000)
  %487 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %486, i32 93)
  %488 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %487, i32 6)
  %489 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %483, %struct.UiNode* %488)
  %490 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %491 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %490)
  %492 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %491, double 0x0000000000000000)
  %493 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %492, i32 764)
  %494 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %489, %struct.UiNode* %493)
  call void @show(%struct.Ui* %475, i8* bitcast ({ i64, [42 x i8] }* @.str.23 to i8*), %struct.UiNode* %494)
  %495 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %496 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %497 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %496)
  %498 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %497, i32 100)
  %499 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %498, i32 100)
  %500 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %501 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %500)
  %502 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %501, i32 100)
  %503 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %502, i32 200)
  %504 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %499, %struct.UiNode* %503)
  call void @show(%struct.Ui* %495, i8* bitcast ({ i64, [20 x i8] }* @.str.24 to i8*), %struct.UiNode* %504)
  %505 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %506 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %507 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %506)
  %508 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %507, i32 100)
  %509 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %508, i32 100)
  %510 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %511 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %510)
  %512 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %511, double 0x0000000000000000)
  %513 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %512, i32 200)
  %514 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %509, %struct.UiNode* %513)
  call void @show(%struct.Ui* %505, i8* bitcast ({ i64, [19 x i8] }* @.str.25 to i8*), %struct.UiNode* %514)
  %515 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %516 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %517 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %516)
  %518 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %517, i32 50)
  %519 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %518, i32 50)
  %520 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %521 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %520, i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*))
  %522 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %519, %struct.UiNode* %521)
  call void @show(%struct.Ui* %515, i8* bitcast ({ i64, [34 x i8] }* @.str.26 to i8*), %struct.UiNode* %522)
  %523 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %524 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %525 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %524)
  %526 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %525)
  %527 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %526, i32 100)
  %528 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %527, i32 100)
  %529 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %530 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %529)
  %531 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %530, double 0x0000000000000000)
  %532 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %531, i32 200)
  %533 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %528, %struct.UiNode* %532)
  call void @show(%struct.Ui* %523, i8* bitcast ({ i64, [46 x i8] }* @.str.28 to i8*), %struct.UiNode* %533)
  %534 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %535 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %536 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %535)
  %537 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %536, i32 100)
  %538 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %537, i32 100)
  %539 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %540 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %539)
  %541 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %540, i32 100)
  %542 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %543 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %542)
  %544 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %543, i32 100)
  %545 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %544, i32 200)
  %546 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %541, %struct.UiNode* %545)
  %547 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %538, %struct.UiNode* %546)
  call void @show(%struct.Ui* %534, i8* bitcast ({ i64, [42 x i8] }* @.str.29 to i8*), %struct.UiNode* %547)
  %548 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %549 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %550 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %549)
  %551 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %550, i32 100)
  %552 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %551, i32 100)
  %553 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %554 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %553)
  %555 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %554, double 0x4059000000000000)
  %556 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %555, double 0x4059000000000000)
  %557 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %558 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %557)
  %559 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %558, i32 10)
  %560 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %559, i32 10)
  %561 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %562 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %561)
  %563 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %562, i32 10)
  %564 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %563, i32 10)
  %565 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %560, %struct.UiNode* %564)
  %566 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %556, %struct.UiNode* %565)
  %567 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %568 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %567)
  %569 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %570 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %569)
  %571 = call %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* %570)
  %572 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %571, i32 10)
  %573 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %572, i32 10)
  %574 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %568, %struct.UiNode* %573)
  %575 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %576 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %575)
  %577 = call %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* %576)
  %578 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %577, i32 10)
  %579 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %578, i32 10)
  %580 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %574, %struct.UiNode* %579)
  %581 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %566, %struct.UiNode* %580)
  %582 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %552, %struct.UiNode* %581)
  call void @show(%struct.Ui* %548, i8* bitcast ({ i64, [13 x i8] }* @.str.30 to i8*), %struct.UiNode* %582)
  %583 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %584 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %585 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %584)
  %586 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %585, i32 428)
  %587 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %586, i32 845)
  %588 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %589 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %588)
  %590 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %589, double 0x4059000000000000)
  %591 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %590, double 0x4059000000000000)
  %592 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %591)
  %593 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %587, %struct.UiNode* %592)
  %594 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %595 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %594)
  %596 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %595, double 0x3FF0000000000000)
  %597 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %593, %struct.UiNode* %596)
  %598 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %599 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %598)
  %600 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %599, double 0x0000000000000000)
  %601 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %600, i32 174)
  %602 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %597, %struct.UiNode* %601)
  call void @show(%struct.Ui* %583, i8* bitcast ({ i64, [39 x i8] }* @.str.31 to i8*), %struct.UiNode* %602)
  %603 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %604 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %605 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %604)
  %606 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %605, i32 200)
  %607 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %608 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %607)
  %609 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %608, i32 0)
  %610 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %609, i32 100)
  %611 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %610, i32 20)
  %612 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %613 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %612)
  %614 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %613, double 0x0000000000000000)
  %615 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %614, i32 200)
  %616 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %611, %struct.UiNode* %615)
  %617 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %606, %struct.UiNode* %616)
  call void @show(%struct.Ui* %603, i8* bitcast ({ i64, [27 x i8] }* @.str.32 to i8*), %struct.UiNode* %617)
  %618 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %619 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %620 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %619)
  %621 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %620, i32 200)
  %622 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %621, i32 200)
  %623 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %622, i32 10)
  %624 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %625 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %624)
  %626 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %625, i32 50)
  %627 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %626, i32 50)
  %628 = call %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* %627)
  %629 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %623, %struct.UiNode* %628)
  %630 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %631 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %630)
  %632 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %631, i32 50)
  %633 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %632, i32 50)
  %634 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %629, %struct.UiNode* %633)
  %635 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %636 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %635)
  %637 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %636, i32 50)
  %638 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %637, i32 50)
  %639 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %634, %struct.UiNode* %638)
  call void @show(%struct.Ui* %618, i8* bitcast ({ i64, [60 x i8] }* @.str.33 to i8*), %struct.UiNode* %639)
  %640 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %641 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %642 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %641)
  %643 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %642, i32 200)
  %644 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %643, i32 200)
  %645 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %644, i32 10)
  %646 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %647 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %646)
  %648 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %647, i32 50)
  %649 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %648, i32 50)
  %650 = call %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* %649)
  %651 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %645, %struct.UiNode* %650)
  %652 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %653 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %652)
  %654 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %653, i32 50)
  %655 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %654, i32 50)
  %656 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %651, %struct.UiNode* %655)
  %657 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %658 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %657)
  %659 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %658, i32 50)
  %660 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %659, i32 50)
  %661 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %656, %struct.UiNode* %660)
  %662 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %663 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %662)
  %664 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %663, i32 50)
  %665 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %664, i32 50)
  %666 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %661, %struct.UiNode* %665)
  %667 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %668 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %667)
  %669 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %668, i32 50)
  %670 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %669, i32 50)
  %671 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %666, %struct.UiNode* %670)
  call void @show(%struct.Ui* %640, i8* bitcast ({ i64, [47 x i8] }* @.str.34 to i8*), %struct.UiNode* %671)
  %672 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %673 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %674 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %673)
  %675 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %674, i32 200)
  %676 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %675, i32 200)
  %677 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %676, i32 10)
  %678 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %679 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %678)
  %680 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %679, i32 50)
  %681 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %680, i32 50)
  %682 = call %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* %681)
  %683 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %677, %struct.UiNode* %682)
  %684 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %685 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %684)
  %686 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %685, i32 50)
  %687 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %686, i32 50)
  %688 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %683, %struct.UiNode* %687)
  call void @show(%struct.Ui* %672, i8* bitcast ({ i64, [39 x i8] }* @.str.35 to i8*), %struct.UiNode* %688)
  %689 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %690 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %691 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %690)
  %692 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %691, i32 200)
  %693 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %692, i32 200)
  %694 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %693, i32 10)
  %695 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %696 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %695)
  %697 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %696, i32 50)
  %698 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %697, i32 50)
  %699 = call %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* %698)
  %700 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %694, %struct.UiNode* %699)
  %701 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %702 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %701)
  %703 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %702, i32 50)
  %704 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %703, i32 50)
  %705 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %700, %struct.UiNode* %704)
  %706 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %707 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %706)
  %708 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %707, i32 50)
  %709 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %708, i32 50)
  %710 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %705, %struct.UiNode* %709)
  call void @show(%struct.Ui* %689, i8* bitcast ({ i64, [57 x i8] }* @.str.36 to i8*), %struct.UiNode* %710)
  %711 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %712 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %713 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %712)
  %714 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %713, i32 200)
  %715 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %714, i32 200)
  %716 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %715, i32 10)
  %717 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %718 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %717)
  %719 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %718, i32 50)
  %720 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %719, i32 50)
  %721 = call %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* %720)
  %722 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %716, %struct.UiNode* %721)
  %723 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %724 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %723)
  %725 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %724, i32 50)
  %726 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %725, i32 50)
  %727 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %722, %struct.UiNode* %726)
  %728 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %729 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %728)
  %730 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %729, i32 50)
  %731 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %730, i32 50)
  %732 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %727, %struct.UiNode* %731)
  %733 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %734 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %733)
  %735 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %734, i32 50)
  %736 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %735, i32 50)
  %737 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %732, %struct.UiNode* %736)
  %738 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %739 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %738)
  %740 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %739, i32 50)
  %741 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %740, i32 50)
  %742 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %737, %struct.UiNode* %741)
  call void @show(%struct.Ui* %711, i8* bitcast ({ i64, [44 x i8] }* @.str.37 to i8*), %struct.UiNode* %742)
  %743 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %744 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %745 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %744)
  %746 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %745, i32 200)
  %747 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %746, i32 200)
  %748 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %747, i32 10)
  %749 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %750 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %749)
  %751 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %750, i32 50)
  %752 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %751, i32 50)
  %753 = call %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* %752)
  %754 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %748, %struct.UiNode* %753)
  %755 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %756 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %755)
  %757 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %756, i32 50)
  %758 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %757, i32 50)
  %759 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %754, %struct.UiNode* %758)
  call void @show(%struct.Ui* %743, i8* bitcast ({ i64, [36 x i8] }* @.str.38 to i8*), %struct.UiNode* %759)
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
