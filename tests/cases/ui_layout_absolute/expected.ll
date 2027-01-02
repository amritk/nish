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

@.str.0 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"absolute_aspect_ratio_fill_max_height\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH HHHH\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"absolute_aspect_ratio_fill_max_width\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"absolute_aspect_ratio_fill_min_height\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"absolute_aspect_ratio_fill_min_width\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"absolute_child_with_main_margin\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"absolute_child_with_max_height\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"absolute_child_with_max_height_larger_shrinkable_grandchild\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"absolute_correct_cross_child_size_with_percentage\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"absolute_layout_align_items_and_justify_content_center\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"absolute_layout_align_items_and_justify_content_center_and_bottom_position\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"absolute_layout_align_items_and_justify_content_center_and_left_position\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [74 x i8] } { i64 73, [74 x i8] c"absolute_layout_align_items_and_justify_content_center_and_right_position\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"absolute_layout_align_items_and_justify_content_center_and_top_position\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"absolute_layout_align_items_and_justify_content_flex_end\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"absolute_layout_align_items_center\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"absolute_layout_align_items_center_on_child_only\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"absolute_layout_align_self_baseline_wrap_reverse\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"absolute_layout_align_self_end_wrap_reverse\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"absolute_layout_align_self_start_wrap_reverse\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"absolute_layout_child_order\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"absolute_layout_in_row_reverse_container\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"absolute_layout_in_wrap_reverse_column_container\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"absolute_layout_in_wrap_reverse_column_container_flex_end\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"absolute_layout_in_wrap_reverse_row_container\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"absolute_layout_in_wrap_reverse_row_container_flex_end\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"absolute_layout_justify_content_center\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"absolute_layout_justify_content_end_row_reverse\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"absolute_layout_justify_content_space_between_row_reverse\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"absolute_layout_justify_content_start_row_reverse\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"absolute_layout_no_inset_margin_auto\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"absolute_layout_no_inset_margin_left_auto\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"absolute_layout_no_inset_margins\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"absolute_layout_no_size\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"absolute_layout_percentage_height\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"absolute_layout_row_width_height_end_bottom\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"absolute_layout_start_top_end_bottom\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"absolute_layout_width_height_end_bottom\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"absolute_layout_width_height_start_top\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"absolute_layout_width_height_start_top_end_bottom\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"absolute_layout_within_border\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"absolute_margin_auto_right_bottom_only_inset\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"absolute_margin_bottom_left\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"absolute_minmax_bottom_right_max\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"absolute_minmax_bottom_right_min_max\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"absolute_minmax_bottom_right_min_max_preferred\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"absolute_minmax_top_left_bottom_right_max\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"absolute_minmax_top_left_bottom_right_min_max\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"absolute_padding_border_overrides_max_size\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"absolute_padding_border_overrides_size\00" }, align 8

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
  %3 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %2)
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 400)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 300)
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %6, i8* bitcast ({ i64, [45 x i8] }* @.str.1 to i8*))
  %8 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %7, i32 50)
  %9 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %8, double 0x4008000000000000)
  %10 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %9)
  %11 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %5, %struct.UiNode* %10)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [38 x i8] }* @.str.0 to i8*), %struct.UiNode* %11)
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 400)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 300)
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %17, i8* bitcast ({ i64, [45 x i8] }* @.str.1 to i8*))
  %19 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %18, i32 50)
  %20 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %19, double 0x3FE0000000000000)
  %21 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %20)
  %22 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %21)
  call void @show(%struct.Ui* %12, i8* bitcast ({ i64, [37 x i8] }* @.str.2 to i8*), %struct.UiNode* %22)
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %24)
  %26 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %25, i32 400)
  %27 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %26, i32 300)
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %28)
  %30 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %29, i32 50)
  %31 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %30, double 0x4008000000000000)
  %32 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %31)
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %32)
  call void @show(%struct.Ui* %23, i8* bitcast ({ i64, [38 x i8] }* @.str.3 to i8*), %struct.UiNode* %33)
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %35)
  %37 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %36, i32 400)
  %38 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %37, i32 300)
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %39)
  %41 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %40, i32 50)
  %42 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %41, double 0x3FE0000000000000)
  %43 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %42)
  %44 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %38, %struct.UiNode* %43)
  call void @show(%struct.Ui* %34, i8* bitcast ({ i64, [37 x i8] }* @.str.4 to i8*), %struct.UiNode* %44)
  %45 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %46 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %47 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %46)
  %48 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %47, i32 20)
  %49 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %48, i32 37)
  %50 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %51 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %50)
  %52 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %51, i32 9)
  %53 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %52, i32 9)
  %54 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %53, i32 7)
  %55 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %54)
  %56 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %49, %struct.UiNode* %55)
  call void @show(%struct.Ui* %45, i8* bitcast ({ i64, [32 x i8] }* @.str.5 to i8*), %struct.UiNode* %56)
  %57 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %58 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %59 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %58)
  %60 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %59, i32 100)
  %61 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %60, i32 200)
  %62 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %63 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %62)
  %64 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %63, i32 100)
  %65 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %64)
  %66 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %65, i32 20)
  %67 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %68 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %67)
  %69 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %68, i32 100)
  %70 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %69, i32 30)
  %71 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %66, %struct.UiNode* %70)
  %72 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %61, %struct.UiNode* %71)
  call void @show(%struct.Ui* %57, i8* bitcast ({ i64, [31 x i8] }* @.str.6 to i8*), %struct.UiNode* %72)
  %73 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %74 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %75 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %74)
  %76 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %75, i32 100)
  %77 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %76, i32 200)
  %78 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %79 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %78)
  %80 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %79, i32 100)
  %81 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %80)
  %82 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %81, i32 20)
  %83 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %84 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %83)
  %85 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %84, i32 150)
  %86 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %85, i32 100)
  %87 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %82, %struct.UiNode* %86)
  %88 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %77, %struct.UiNode* %87)
  call void @show(%struct.Ui* %73, i8* bitcast ({ i64, [60 x i8] }* @.str.7 to i8*), %struct.UiNode* %88)
  %89 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %90 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %91 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %90)
  %92 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %91, i32 300)
  %93 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %92, i32 110)
  %94 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %95 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %94)
  %96 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %95)
  %97 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %96, i32 50)
  %98 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %97, i32 40)
  %99 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %100 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %99)
  %101 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %100, i32 200)
  %102 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %101, i32 10)
  %103 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %98, %struct.UiNode* %102)
  %104 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %105 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %104)
  %106 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %105, double 0x4059000000000000)
  %107 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %106, i32 10)
  %108 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %103, %struct.UiNode* %107)
  %109 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %110 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %109)
  %111 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %110, double 0x4059000000000000)
  %112 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %111, i32 10)
  %113 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %114 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %113)
  %115 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %114, i32 10)
  %116 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %115, i32 10)
  %117 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %112, %struct.UiNode* %116)
  %118 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %108, %struct.UiNode* %117)
  %119 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %93, %struct.UiNode* %118)
  call void @show(%struct.Ui* %89, i8* bitcast ({ i64, [50 x i8] }* @.str.8 to i8*), %struct.UiNode* %119)
  %120 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %121 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %122 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %121)
  %123 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %122)
  %124 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %123)
  %125 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %124, i32 110)
  %126 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %125, i32 100)
  %127 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %128 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %127)
  %129 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %128, i32 60)
  %130 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %129, i32 40)
  %131 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %130)
  %132 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %126, %struct.UiNode* %131)
  call void @show(%struct.Ui* %120, i8* bitcast ({ i64, [55 x i8] }* @.str.9 to i8*), %struct.UiNode* %132)
  %133 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %134 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %135 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %134)
  %136 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %135)
  %137 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %136)
  %138 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %137, i32 110)
  %139 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %138, i32 100)
  %140 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %141 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %140)
  %142 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %141, i32 60)
  %143 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %142, i32 40)
  %144 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %143)
  %145 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %144, i32 10)
  %146 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %139, %struct.UiNode* %145)
  call void @show(%struct.Ui* %133, i8* bitcast ({ i64, [75 x i8] }* @.str.10 to i8*), %struct.UiNode* %146)
  %147 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %148 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %149 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %148)
  %150 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %149)
  %151 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %150)
  %152 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %151, i32 110)
  %153 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %152, i32 100)
  %154 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %155 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %154)
  %156 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %155, i32 60)
  %157 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %156, i32 40)
  %158 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %157)
  %159 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %158, i32 5)
  %160 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %153, %struct.UiNode* %159)
  call void @show(%struct.Ui* %147, i8* bitcast ({ i64, [73 x i8] }* @.str.11 to i8*), %struct.UiNode* %160)
  %161 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %162 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %163 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %162)
  %164 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %163)
  %165 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %164)
  %166 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %165, i32 110)
  %167 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %166, i32 100)
  %168 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %169 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %168)
  %170 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %169, i32 60)
  %171 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %170, i32 40)
  %172 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %171)
  %173 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %172, i32 5)
  %174 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %167, %struct.UiNode* %173)
  call void @show(%struct.Ui* %161, i8* bitcast ({ i64, [74 x i8] }* @.str.12 to i8*), %struct.UiNode* %174)
  %175 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %176 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %177 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %176)
  %178 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %177)
  %179 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %178)
  %180 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %179, i32 110)
  %181 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %180, i32 100)
  %182 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %183 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %182)
  %184 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %183, i32 60)
  %185 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %184, i32 40)
  %186 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %185)
  %187 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %186, i32 10)
  %188 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %181, %struct.UiNode* %187)
  call void @show(%struct.Ui* %175, i8* bitcast ({ i64, [72 x i8] }* @.str.13 to i8*), %struct.UiNode* %188)
  %189 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %190 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %191 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %190)
  %192 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %191)
  %193 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %192)
  %194 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %193, i32 110)
  %195 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %194, i32 100)
  %196 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %197 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %196)
  %198 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %197, i32 60)
  %199 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %198, i32 40)
  %200 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %199)
  %201 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %195, %struct.UiNode* %200)
  call void @show(%struct.Ui* %189, i8* bitcast ({ i64, [57 x i8] }* @.str.14 to i8*), %struct.UiNode* %201)
  %202 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %203 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %204 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %203)
  %205 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %204)
  %206 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %205, i32 110)
  %207 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %206, i32 100)
  %208 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %209 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %208)
  %210 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %209, i32 60)
  %211 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %210, i32 40)
  %212 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %211)
  %213 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %207, %struct.UiNode* %212)
  call void @show(%struct.Ui* %202, i8* bitcast ({ i64, [35 x i8] }* @.str.15 to i8*), %struct.UiNode* %213)
  %214 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %215 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %216 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %215)
  %217 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %216, i32 110)
  %218 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %217, i32 100)
  %219 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %220 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %219)
  %221 = call %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* %220)
  %222 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %221, i32 60)
  %223 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %222, i32 40)
  %224 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %223)
  %225 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %218, %struct.UiNode* %224)
  call void @show(%struct.Ui* %214, i8* bitcast ({ i64, [49 x i8] }* @.str.16 to i8*), %struct.UiNode* %225)
  %226 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %227 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %228 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %227)
  %229 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %228)
  %230 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %229, i32 100)
  %231 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %230, i32 100)
  %232 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %233 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %232)
  %234 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %233)
  %235 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %234, i32 20)
  %236 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %235, i32 20)
  %237 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %236)
  %238 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %231, %struct.UiNode* %237)
  call void @show(%struct.Ui* %226, i8* bitcast ({ i64, [49 x i8] }* @.str.17 to i8*), %struct.UiNode* %238)
  %239 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %240 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %241 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %240)
  %242 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %241)
  %243 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %242, i32 100)
  %244 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %243, i32 100)
  %245 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %246 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %245)
  %247 = call %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* %246)
  %248 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %247, i32 20)
  %249 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %248, i32 20)
  %250 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %249)
  %251 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %244, %struct.UiNode* %250)
  call void @show(%struct.Ui* %239, i8* bitcast ({ i64, [44 x i8] }* @.str.18 to i8*), %struct.UiNode* %251)
  %252 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %253 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %254 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %253)
  %255 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %254)
  %256 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %255, i32 100)
  %257 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %256, i32 100)
  %258 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %259 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %258)
  %260 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %259)
  %261 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %260, i32 20)
  %262 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %261, i32 20)
  %263 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %262)
  %264 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %257, %struct.UiNode* %263)
  call void @show(%struct.Ui* %252, i8* bitcast ({ i64, [46 x i8] }* @.str.19 to i8*), %struct.UiNode* %264)
  %265 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %266 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %267 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %266)
  %268 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %267)
  %269 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %268)
  %270 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %269, i32 110)
  %271 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %270, i32 100)
  %272 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %273 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %272)
  %274 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %273, i32 60)
  %275 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %274, i32 40)
  %276 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %271, %struct.UiNode* %275)
  %277 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %278 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %277)
  %279 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %278, i32 60)
  %280 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %279, i32 40)
  %281 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %280)
  %282 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %276, %struct.UiNode* %281)
  %283 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %284 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %283)
  %285 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %284, i32 60)
  %286 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %285, i32 40)
  %287 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %282, %struct.UiNode* %286)
  call void @show(%struct.Ui* %265, i8* bitcast ({ i64, [28 x i8] }* @.str.20 to i8*), %struct.UiNode* %287)
  %288 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %289 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %290 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %289)
  %291 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %290)
  %292 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %291, i32 100)
  %293 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %292, i32 100)
  %294 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %295 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %294)
  %296 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %295, i32 20)
  %297 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %296, i32 20)
  %298 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %297)
  %299 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %293, %struct.UiNode* %298)
  call void @show(%struct.Ui* %288, i8* bitcast ({ i64, [41 x i8] }* @.str.21 to i8*), %struct.UiNode* %299)
  %300 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %301 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %302 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %301)
  %303 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %302)
  %304 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %303, i32 100)
  %305 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %304, i32 100)
  %306 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %307 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %306)
  %308 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %307, i32 20)
  %309 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %308, i32 20)
  %310 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %309)
  %311 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %305, %struct.UiNode* %310)
  call void @show(%struct.Ui* %300, i8* bitcast ({ i64, [49 x i8] }* @.str.22 to i8*), %struct.UiNode* %311)
  %312 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %313 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %314 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %313)
  %315 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %314)
  %316 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %315, i32 100)
  %317 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %316, i32 100)
  %318 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %319 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %318)
  %320 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %319)
  %321 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %320, i32 20)
  %322 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %321, i32 20)
  %323 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %322)
  %324 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %317, %struct.UiNode* %323)
  call void @show(%struct.Ui* %312, i8* bitcast ({ i64, [58 x i8] }* @.str.23 to i8*), %struct.UiNode* %324)
  %325 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %326 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %327 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %326)
  %328 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %327)
  %329 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %328, i32 100)
  %330 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %329, i32 100)
  %331 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %332 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %331)
  %333 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %332, i32 20)
  %334 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %333, i32 20)
  %335 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %334)
  %336 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %330, %struct.UiNode* %335)
  call void @show(%struct.Ui* %325, i8* bitcast ({ i64, [46 x i8] }* @.str.24 to i8*), %struct.UiNode* %336)
  %337 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %338 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %339 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %338)
  %340 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %339)
  %341 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %340, i32 100)
  %342 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %341, i32 100)
  %343 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %344 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %343)
  %345 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %344)
  %346 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %345, i32 20)
  %347 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %346, i32 20)
  %348 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %347)
  %349 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %342, %struct.UiNode* %348)
  call void @show(%struct.Ui* %337, i8* bitcast ({ i64, [55 x i8] }* @.str.25 to i8*), %struct.UiNode* %349)
  %350 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %351 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %352 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %351)
  %353 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %352)
  %354 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %353, i32 110)
  %355 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %354, i32 100)
  %356 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %357 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %356)
  %358 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %357, i32 60)
  %359 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %358, i32 40)
  %360 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %359)
  %361 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %355, %struct.UiNode* %360)
  call void @show(%struct.Ui* %350, i8* bitcast ({ i64, [39 x i8] }* @.str.26 to i8*), %struct.UiNode* %361)
  %362 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %363 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %364 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %363)
  %365 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %364)
  %366 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %365)
  %367 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %366, i32 100)
  %368 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %367, i32 100)
  %369 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %370 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %369)
  %371 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %370, i32 20)
  %372 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %371, i32 20)
  %373 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %372)
  %374 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %368, %struct.UiNode* %373)
  call void @show(%struct.Ui* %362, i8* bitcast ({ i64, [48 x i8] }* @.str.27 to i8*), %struct.UiNode* %374)
  %375 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %376 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %377 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %376)
  %378 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %377)
  %379 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %378)
  %380 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %379, i32 100)
  %381 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %380, i32 100)
  %382 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %383 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %382)
  %384 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %383, i32 20)
  %385 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %384, i32 20)
  %386 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %385)
  %387 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %381, %struct.UiNode* %386)
  call void @show(%struct.Ui* %375, i8* bitcast ({ i64, [58 x i8] }* @.str.28 to i8*), %struct.UiNode* %387)
  %388 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %389 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %390 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %389)
  %391 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %390)
  %392 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %391)
  %393 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %392, i32 100)
  %394 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %393, i32 100)
  %395 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %396 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %395)
  %397 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %396, i32 20)
  %398 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %397, i32 20)
  %399 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %398)
  %400 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %394, %struct.UiNode* %399)
  call void @show(%struct.Ui* %388, i8* bitcast ({ i64, [50 x i8] }* @.str.29 to i8*), %struct.UiNode* %400)
  %401 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %402 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %403 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %402)
  %404 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %403, i32 100)
  %405 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %404, i32 100)
  %406 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %407 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %406)
  %408 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %407, i32 20)
  %409 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %408, i32 20)
  %410 = call %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* %409)
  %411 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %410)
  %412 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %405, %struct.UiNode* %411)
  call void @show(%struct.Ui* %401, i8* bitcast ({ i64, [37 x i8] }* @.str.30 to i8*), %struct.UiNode* %412)
  %413 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %414 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %415 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %414)
  %416 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %415, i32 100)
  %417 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %416, i32 100)
  %418 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %419 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %418)
  %420 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %419, i32 20)
  %421 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %420, i32 20)
  %422 = call %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* %421)
  %423 = call %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* %422)
  %424 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %423)
  %425 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %417, %struct.UiNode* %424)
  call void @show(%struct.Ui* %413, i8* bitcast ({ i64, [42 x i8] }* @.str.31 to i8*), %struct.UiNode* %425)
  %426 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %427 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %428 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %427)
  %429 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %428, i32 100)
  %430 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %429, i32 100)
  %431 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %432 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %431)
  %433 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %432, i32 20)
  %434 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %433, i32 20)
  %435 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %434, i32 4)
  %436 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %435, i32 1)
  %437 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %436, i32 2)
  %438 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %437, i32 3)
  %439 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %438)
  %440 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %430, %struct.UiNode* %439)
  call void @show(%struct.Ui* %426, i8* bitcast ({ i64, [33 x i8] }* @.str.32 to i8*), %struct.UiNode* %440)
  %441 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %442 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %443 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %442)
  %444 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %443, i32 100)
  %445 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %444, i32 100)
  %446 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %447 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %446)
  %448 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %447)
  %449 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %445, %struct.UiNode* %448)
  call void @show(%struct.Ui* %441, i8* bitcast ({ i64, [24 x i8] }* @.str.33 to i8*), %struct.UiNode* %449)
  %450 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %451 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %452 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %451)
  %453 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %452, i32 200)
  %454 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %453, i32 100)
  %455 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %456 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %455)
  %457 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %456, i32 10)
  %458 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %457, double 0x4049000000000000)
  %459 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %458)
  %460 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %459, i32 10)
  %461 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %460, i32 10)
  %462 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %454, %struct.UiNode* %461)
  call void @show(%struct.Ui* %450, i8* bitcast ({ i64, [34 x i8] }* @.str.34 to i8*), %struct.UiNode* %462)
  %463 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %464 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %465 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %464)
  %466 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %465, i32 100)
  %467 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %466, i32 100)
  %468 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %469 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %468)
  %470 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %469, i32 10)
  %471 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %470, i32 10)
  %472 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %471)
  %473 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %472, i32 10)
  %474 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %473, i32 10)
  %475 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %467, %struct.UiNode* %474)
  call void @show(%struct.Ui* %463, i8* bitcast ({ i64, [44 x i8] }* @.str.35 to i8*), %struct.UiNode* %475)
  %476 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %477 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %478 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %477)
  %479 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %478, i32 100)
  %480 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %479, i32 100)
  %481 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %482 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %481)
  %483 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %482)
  %484 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %483, i32 10)
  %485 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %484, i32 10)
  %486 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %485, i32 10)
  %487 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %486, i32 10)
  %488 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %480, %struct.UiNode* %487)
  call void @show(%struct.Ui* %476, i8* bitcast ({ i64, [37 x i8] }* @.str.36 to i8*), %struct.UiNode* %488)
  %489 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %490 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %491 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %490)
  %492 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %491, i32 100)
  %493 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %492, i32 100)
  %494 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %495 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %494)
  %496 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %495, i32 10)
  %497 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %496, i32 10)
  %498 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %497)
  %499 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %498, i32 10)
  %500 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %499, i32 10)
  %501 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %493, %struct.UiNode* %500)
  call void @show(%struct.Ui* %489, i8* bitcast ({ i64, [40 x i8] }* @.str.37 to i8*), %struct.UiNode* %501)
  %502 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %503 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %504 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %503)
  %505 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %504, i32 100)
  %506 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %505, i32 100)
  %507 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %508 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %507)
  %509 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %508, i32 10)
  %510 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %509, i32 10)
  %511 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %510)
  %512 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %511, i32 10)
  %513 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %512, i32 10)
  %514 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %506, %struct.UiNode* %513)
  call void @show(%struct.Ui* %502, i8* bitcast ({ i64, [39 x i8] }* @.str.38 to i8*), %struct.UiNode* %514)
  %515 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %516 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %517 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %516)
  %518 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %517, i32 100)
  %519 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %518, i32 100)
  %520 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %521 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %520)
  %522 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %521, i32 10)
  %523 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %522, i32 10)
  %524 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %523)
  %525 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %524, i32 10)
  %526 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %525, i32 10)
  %527 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %526, i32 10)
  %528 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %527, i32 10)
  %529 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %519, %struct.UiNode* %528)
  call void @show(%struct.Ui* %515, i8* bitcast ({ i64, [50 x i8] }* @.str.39 to i8*), %struct.UiNode* %529)
  %530 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %531 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %532 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %531)
  %533 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %532, i32 100)
  %534 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %533, i32 100)
  %535 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %534, i32 10)
  %536 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %535, i32 10)
  %537 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %538 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %537)
  %539 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %538, i32 50)
  %540 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %539, i32 50)
  %541 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %540)
  %542 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %541, i32 0)
  %543 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %542, i32 0)
  %544 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %536, %struct.UiNode* %543)
  %545 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %546 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %545)
  %547 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %546, i32 50)
  %548 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %547, i32 50)
  %549 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %548)
  %550 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %549, i32 0)
  %551 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %550, i32 0)
  %552 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %544, %struct.UiNode* %551)
  %553 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %554 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %553)
  %555 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %554, i32 50)
  %556 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %555, i32 50)
  %557 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %556, i32 10)
  %558 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %557)
  %559 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %558, i32 0)
  %560 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %559, i32 0)
  %561 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %552, %struct.UiNode* %560)
  %562 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %563 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %562)
  %564 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %563, i32 50)
  %565 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %564, i32 50)
  %566 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %565, i32 10)
  %567 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %566)
  %568 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %567, i32 0)
  %569 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %568, i32 0)
  %570 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %561, %struct.UiNode* %569)
  call void @show(%struct.Ui* %530, i8* bitcast ({ i64, [30 x i8] }* @.str.40 to i8*), %struct.UiNode* %570)
  %571 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %572 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %573 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %572)
  %574 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %573, i32 200)
  %575 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %574, i32 200)
  %576 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %577 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %576)
  %578 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %577, i32 50)
  %579 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %578, i32 50)
  %580 = call %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* %579)
  %581 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %580)
  %582 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %581, i32 20)
  %583 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %582, i32 20)
  %584 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %575, %struct.UiNode* %583)
  call void @show(%struct.Ui* %571, i8* bitcast ({ i64, [45 x i8] }* @.str.41 to i8*), %struct.UiNode* %584)
  %585 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %586 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %587 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %586)
  %588 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %587)
  %589 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %588, i32 100)
  %590 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %589, i32 100)
  %591 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %592 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %591)
  %593 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %592, i32 10)
  %594 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %593, i32 10)
  %595 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %594, i32 10)
  %596 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %595, i32 10)
  %597 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %596)
  %598 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %590, %struct.UiNode* %597)
  call void @show(%struct.Ui* %585, i8* bitcast ({ i64, [28 x i8] }* @.str.42 to i8*), %struct.UiNode* %598)
  %599 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %600 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %601 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %600)
  %602 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %601, i32 100)
  %603 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %602, i32 100)
  %604 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %605 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %604)
  %606 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %605, i32 100)
  %607 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %606, i32 100)
  %608 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %607, i32 40)
  %609 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %608, i32 30)
  %610 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %609)
  %611 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %610, i32 10)
  %612 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %611, i32 10)
  %613 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %603, %struct.UiNode* %612)
  call void @show(%struct.Ui* %599, i8* bitcast ({ i64, [33 x i8] }* @.str.43 to i8*), %struct.UiNode* %613)
  %614 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %615 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %616 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %615)
  %617 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %616, i32 100)
  %618 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %617, i32 100)
  %619 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %620 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %619)
  %621 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %620, i32 50)
  %622 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %621, i32 60)
  %623 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %622, i32 40)
  %624 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %623, i32 30)
  %625 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %624)
  %626 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %625, i32 10)
  %627 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %626, i32 10)
  %628 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %618, %struct.UiNode* %627)
  call void @show(%struct.Ui* %614, i8* bitcast ({ i64, [37 x i8] }* @.str.44 to i8*), %struct.UiNode* %628)
  %629 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %630 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %631 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %630)
  %632 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %631, i32 100)
  %633 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %632, i32 100)
  %634 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %635 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %634)
  %636 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %635, i32 200)
  %637 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %636, i32 200)
  %638 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %637, i32 50)
  %639 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %638, i32 60)
  %640 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %639, i32 40)
  %641 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %640, i32 30)
  %642 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %641)
  %643 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %642, i32 10)
  %644 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %643, i32 10)
  %645 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %633, %struct.UiNode* %644)
  call void @show(%struct.Ui* %629, i8* bitcast ({ i64, [47 x i8] }* @.str.45 to i8*), %struct.UiNode* %645)
  %646 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %647 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %648 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %647)
  %649 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %648, i32 100)
  %650 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %649, i32 100)
  %651 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %652 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %651)
  %653 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %652, i32 40)
  %654 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %653, i32 30)
  %655 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %654)
  %656 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %655, i32 10)
  %657 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %656, i32 10)
  %658 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %657, i32 10)
  %659 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %658, i32 10)
  %660 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %650, %struct.UiNode* %659)
  call void @show(%struct.Ui* %646, i8* bitcast ({ i64, [42 x i8] }* @.str.46 to i8*), %struct.UiNode* %660)
  %661 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %662 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %663 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %662)
  %664 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %663, i32 100)
  %665 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %664, i32 100)
  %666 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %667 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %666)
  %668 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %667, i32 50)
  %669 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %668, i32 60)
  %670 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %669, i32 40)
  %671 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %670, i32 30)
  %672 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %671)
  %673 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %672, i32 10)
  %674 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %673, i32 10)
  %675 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %674, i32 10)
  %676 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %675, i32 10)
  %677 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %665, %struct.UiNode* %676)
  call void @show(%struct.Ui* %661, i8* bitcast ({ i64, [46 x i8] }* @.str.47 to i8*), %struct.UiNode* %677)
  %678 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %679 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %680 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %679)
  %681 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %682 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %681)
  %683 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %682, i32 12)
  %684 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %683, i32 12)
  %685 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %684, i32 8)
  %686 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %685, i32 2)
  %687 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %686, i32 4)
  %688 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %687, i32 6)
  %689 = call %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* %688, i32 7)
  %690 = call %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* %689, i32 1)
  %691 = call %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* %690, i32 3)
  %692 = call %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* %691, i32 5)
  %693 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %692)
  %694 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %680, %struct.UiNode* %693)
  call void @show(%struct.Ui* %678, i8* bitcast ({ i64, [43 x i8] }* @.str.48 to i8*), %struct.UiNode* %694)
  %695 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %696 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %697 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %696)
  %698 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %699 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %698)
  %700 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %699, i32 12)
  %701 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %700, i32 12)
  %702 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %701, i32 8)
  %703 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %702, i32 2)
  %704 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %703, i32 4)
  %705 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %704, i32 6)
  %706 = call %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* %705, i32 7)
  %707 = call %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* %706, i32 1)
  %708 = call %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* %707, i32 3)
  %709 = call %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* %708, i32 5)
  %710 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %709)
  %711 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %697, %struct.UiNode* %710)
  call void @show(%struct.Ui* %695, i8* bitcast ({ i64, [39 x i8] }* @.str.49 to i8*), %struct.UiNode* %711)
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
