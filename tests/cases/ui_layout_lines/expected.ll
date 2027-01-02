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

@.str.0 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"flex_column_intrinsic_height_measures_child_at_max_width\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"HHHHHHHHHHHH HHHHHHHHHHHH HHHHHHHHHHHH\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"flex_column_stretch_margin_x_exceeds_container_width\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"flex_container_baseline_column_reverse\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"flex_container_baseline_column_reverse_wrap_reverse\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"flex_container_baseline_wrap_reverse_multiline\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"flex_container_baseline_wrap_reverse_multiline_column\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"flex_container_baseline_wrap_reverse_multiline_text\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"HH\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"flex_direction_column\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"flex_direction_column_no_height\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"flex_direction_column_reverse\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"flex_direction_column_reverse_no_height\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"flex_direction_row\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"flex_direction_row_no_width\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"flex_direction_row_reverse\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"flex_root_ignored\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"flex_wrap_align_stretch_fits_one_row\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"flex_wrap_children_with_min_main_overriding_flex_basis\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"flex_wrap_wrap_to_child_height\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"multiline_column_max_height\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"wrap_child\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"wrap_column\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"wrap_column_auto_height_does_not_wrap_against_available_space\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"wrap_column_definite_main_size_percent_basis\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"HHHHHHHHHH HHHHHHHHHH\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"wrap_column_indefinite_main_size_percent_basis\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"wrap_grandchild\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"wrap_nodes_with_content_sizing_margin_cross\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"wrap_nodes_with_content_sizing_overflowing_margin\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"wrap_reverse_column\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"wrap_reverse_column_fixed_size\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"wrap_reverse_row\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"wrap_reverse_row_align_content_center\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"wrap_reverse_row_align_content_flex_start\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"wrap_reverse_row_align_content_space_around\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"wrap_reverse_row_align_content_stretch\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"wrap_reverse_row_align_content_stretch_overflow\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"wrap_reverse_row_single_line_different_size\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"wrap_row\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"wrap_row_align_items_center\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"wrap_row_align_items_flex_end\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"wrapped_column_max_height\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"wrapped_column_max_height_flex\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"wrapped_row_within_align_items_center\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"wrapped_row_within_align_items_flex_end\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"wrapped_row_within_align_items_flex_start\00" }, align 8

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
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 300)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %5, i8* bitcast ({ i64, [39 x i8] }* @.str.1 to i8*))
  %7 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %6, double 0x3FF0000000000000)
  %8 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %7, i32 0)
  %9 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %8, double 0x4059000000000000)
  %10 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %9, i32 200)
  %11 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %4, %struct.UiNode* %10)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [57 x i8] }* @.str.0 to i8*), %struct.UiNode* %11)
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 20)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 100)
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %17)
  %19 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %18, i32 20)
  %20 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %19, i32 30)
  %21 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %20, i32 10)
  %22 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %23 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %22)
  %24 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %23, double 0x3FF0000000000000)
  %25 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %24, i32 10)
  %26 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %25, i32 20)
  %27 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %21, %struct.UiNode* %26)
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %28)
  %30 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %29, double 0x3FF0000000000000)
  %31 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %30, i32 10)
  %32 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %31, i32 20)
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %32)
  %34 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %33)
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %35)
  %37 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %36, i32 20)
  %38 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %37, i32 30)
  %39 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %38, i32 10)
  %40 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %34, %struct.UiNode* %39)
  %41 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %42 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %41)
  %43 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %42)
  %44 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %43, i32 30)
  %45 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %44, i32 10)
  %46 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %47 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %46)
  %48 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %47, i32 5)
  %49 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %48, i32 10)
  %50 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %45, %struct.UiNode* %49)
  %51 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %52 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %51)
  %53 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %52, i32 5)
  %54 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %53, i32 10)
  %55 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %50, %struct.UiNode* %54)
  %56 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %40, %struct.UiNode* %55)
  call void @show(%struct.Ui* %12, i8* bitcast ({ i64, [53 x i8] }* @.str.2 to i8*), %struct.UiNode* %56)
  %57 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %58 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %59 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %58)
  %60 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %59)
  %61 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %60, i32 200)
  %62 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %61, i32 200)
  %63 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %64 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %63)
  %65 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %64, i32 50)
  %66 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %65, i32 100)
  %67 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %62, %struct.UiNode* %66)
  %68 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %69 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %68)
  %70 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %69)
  %71 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %70, i32 60)
  %72 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %71, i32 90)
  %73 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %74 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %73)
  %75 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %74, i32 60)
  %76 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %75, i32 20)
  %77 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %72, %struct.UiNode* %76)
  %78 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %79 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %78)
  %80 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %79, i32 60)
  %81 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %80, i32 30)
  %82 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %77, %struct.UiNode* %81)
  %83 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %67, %struct.UiNode* %82)
  call void @show(%struct.Ui* %57, i8* bitcast ({ i64, [39 x i8] }* @.str.3 to i8*), %struct.UiNode* %83)
  %84 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %85 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %86 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %85)
  %87 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %86)
  %88 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %87, i32 300)
  %89 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %88, i32 200)
  %90 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %91 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %90)
  %92 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %91, i32 50)
  %93 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %92, i32 150)
  %94 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %89, %struct.UiNode* %93)
  %95 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %96 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %95)
  %97 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %96)
  %98 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %97)
  %99 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %98)
  %100 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %99, i32 120)
  %101 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %100, i32 130)
  %102 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %103 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %102)
  %104 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %103, i32 40)
  %105 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %104, i32 60)
  %106 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %101, %struct.UiNode* %105)
  %107 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %108 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %107)
  %109 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %108, i32 40)
  %110 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %109, i32 60)
  %111 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %106, %struct.UiNode* %110)
  %112 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %113 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %112)
  %114 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %113, i32 40)
  %115 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %114, i32 50)
  %116 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %111, %struct.UiNode* %115)
  %117 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %118 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %117)
  %119 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %118, i32 40)
  %120 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %119, i32 40)
  %121 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %116, %struct.UiNode* %120)
  %122 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %94, %struct.UiNode* %121)
  call void @show(%struct.Ui* %84, i8* bitcast ({ i64, [52 x i8] }* @.str.4 to i8*), %struct.UiNode* %122)
  %123 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %124 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %125 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %124)
  %126 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %125)
  %127 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %126, i32 200)
  %128 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %127, i32 200)
  %129 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %130 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %129)
  %131 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %130, i32 50)
  %132 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %131, i32 100)
  %133 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %128, %struct.UiNode* %132)
  %134 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %135 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %134)
  %136 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %135)
  %137 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %136)
  %138 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %137)
  %139 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %138, i32 100)
  %140 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %139, i32 120)
  %141 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %142 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %141)
  %143 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %142, i32 60)
  %144 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %143, i32 20)
  %145 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %140, %struct.UiNode* %144)
  %146 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %147 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %146)
  %148 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %147, i32 40)
  %149 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %148, i32 40)
  %150 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %145, %struct.UiNode* %149)
  %151 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %152 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %151)
  %153 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %152, i32 60)
  %154 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %153, i32 30)
  %155 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %150, %struct.UiNode* %154)
  %156 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %157 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %156)
  %158 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %157, i32 40)
  %159 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %158, i32 10)
  %160 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %155, %struct.UiNode* %159)
  %161 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %133, %struct.UiNode* %160)
  call void @show(%struct.Ui* %123, i8* bitcast ({ i64, [47 x i8] }* @.str.5 to i8*), %struct.UiNode* %161)
  %162 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %163 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %164 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %163)
  %165 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %164)
  %166 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %165, i32 200)
  %167 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %166, i32 200)
  %168 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %169 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %168)
  %170 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %169, i32 50)
  %171 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %170, i32 100)
  %172 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %167, %struct.UiNode* %171)
  %173 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %174 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %173)
  %175 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %174)
  %176 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %175)
  %177 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %176, i32 120)
  %178 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %177, i32 100)
  %179 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %180 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %179)
  %181 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %180, i32 40)
  %182 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %181, i32 60)
  %183 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %178, %struct.UiNode* %182)
  %184 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %185 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %184)
  %186 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %185, i32 40)
  %187 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %186, i32 60)
  %188 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %183, %struct.UiNode* %187)
  %189 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %190 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %189)
  %191 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %190, i32 40)
  %192 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %191, i32 60)
  %193 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %188, %struct.UiNode* %192)
  %194 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %172, %struct.UiNode* %193)
  call void @show(%struct.Ui* %162, i8* bitcast ({ i64, [54 x i8] }* @.str.6 to i8*), %struct.UiNode* %194)
  %195 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %196 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %197 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %196)
  %198 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %197)
  %199 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %198, i32 300)
  %200 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %199, i32 200)
  %201 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %202 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %201)
  %203 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %202, i32 50)
  %204 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %203, i32 100)
  %205 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %200, %struct.UiNode* %204)
  %206 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %207 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %206)
  %208 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %207)
  %209 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %208)
  %210 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %209, i32 100)
  %211 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %210, i32 120)
  %212 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %213 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %212, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %214 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %213)
  %215 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %214, i32 60)
  %216 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %211, %struct.UiNode* %215)
  %217 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %218 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %217)
  %219 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %218, i32 40)
  %220 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %219, i32 40)
  %221 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %216, %struct.UiNode* %220)
  %222 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %223 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %222)
  %224 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %223, i32 60)
  %225 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %224, i32 30)
  %226 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %221, %struct.UiNode* %225)
  %227 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %228 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %227)
  %229 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %228, i32 40)
  %230 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %229, i32 10)
  %231 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %226, %struct.UiNode* %230)
  %232 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %205, %struct.UiNode* %231)
  call void @show(%struct.Ui* %195, i8* bitcast ({ i64, [52 x i8] }* @.str.7 to i8*), %struct.UiNode* %232)
  %233 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %234 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %235 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %234)
  %236 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %235, i32 100)
  %237 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %236, i32 100)
  %238 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %239 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %238)
  %240 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %239, i32 10)
  %241 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %237, %struct.UiNode* %240)
  %242 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %243 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %242)
  %244 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %243, i32 10)
  %245 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %241, %struct.UiNode* %244)
  %246 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %247 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %246)
  %248 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %247, i32 10)
  %249 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %245, %struct.UiNode* %248)
  call void @show(%struct.Ui* %233, i8* bitcast ({ i64, [22 x i8] }* @.str.9 to i8*), %struct.UiNode* %249)
  %250 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %251 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %252 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %251)
  %253 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %252, i32 100)
  %254 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %255 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %254)
  %256 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %255, i32 10)
  %257 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %253, %struct.UiNode* %256)
  %258 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %259 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %258)
  %260 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %259, i32 10)
  %261 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %257, %struct.UiNode* %260)
  %262 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %263 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %262)
  %264 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %263, i32 10)
  %265 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %261, %struct.UiNode* %264)
  call void @show(%struct.Ui* %250, i8* bitcast ({ i64, [32 x i8] }* @.str.10 to i8*), %struct.UiNode* %265)
  %266 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %267 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %268 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %267)
  %269 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %268)
  %270 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %269, i32 100)
  %271 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %270, i32 100)
  %272 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %273 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %272)
  %274 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %273, i32 10)
  %275 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %271, %struct.UiNode* %274)
  %276 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %277 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %276)
  %278 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %277, i32 10)
  %279 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %275, %struct.UiNode* %278)
  %280 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %281 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %280)
  %282 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %281, i32 10)
  %283 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %279, %struct.UiNode* %282)
  call void @show(%struct.Ui* %266, i8* bitcast ({ i64, [30 x i8] }* @.str.11 to i8*), %struct.UiNode* %283)
  %284 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %285 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %286 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %285)
  %287 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %286)
  %288 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %287, i32 100)
  %289 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %290 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %289)
  %291 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %290, i32 10)
  %292 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %288, %struct.UiNode* %291)
  %293 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %294 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %293)
  %295 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %294, i32 10)
  %296 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %292, %struct.UiNode* %295)
  %297 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %298 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %297)
  %299 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %298, i32 10)
  %300 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %296, %struct.UiNode* %299)
  call void @show(%struct.Ui* %284, i8* bitcast ({ i64, [40 x i8] }* @.str.12 to i8*), %struct.UiNode* %300)
  %301 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %302 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %303 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %302)
  %304 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %303, i32 100)
  %305 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %304, i32 100)
  %306 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %307 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %306)
  %308 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %307, i32 10)
  %309 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %305, %struct.UiNode* %308)
  %310 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %311 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %310)
  %312 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %311, i32 10)
  %313 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %309, %struct.UiNode* %312)
  %314 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %315 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %314)
  %316 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %315, i32 10)
  %317 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %313, %struct.UiNode* %316)
  call void @show(%struct.Ui* %301, i8* bitcast ({ i64, [19 x i8] }* @.str.13 to i8*), %struct.UiNode* %317)
  %318 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %319 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %320 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %319)
  %321 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %320, i32 100)
  %322 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %323 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %322)
  %324 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %323, i32 10)
  %325 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %321, %struct.UiNode* %324)
  %326 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %327 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %326)
  %328 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %327, i32 10)
  %329 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %325, %struct.UiNode* %328)
  %330 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %331 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %330)
  %332 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %331, i32 10)
  %333 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %329, %struct.UiNode* %332)
  call void @show(%struct.Ui* %318, i8* bitcast ({ i64, [28 x i8] }* @.str.14 to i8*), %struct.UiNode* %333)
  %334 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %335 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %336 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %335)
  %337 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %336)
  %338 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %337, i32 100)
  %339 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %338, i32 100)
  %340 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %341 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %340)
  %342 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %341, i32 10)
  %343 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %339, %struct.UiNode* %342)
  %344 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %345 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %344)
  %346 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %345, i32 10)
  %347 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %343, %struct.UiNode* %346)
  %348 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %349 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %348)
  %350 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %349, i32 10)
  %351 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %347, %struct.UiNode* %350)
  call void @show(%struct.Ui* %334, i8* bitcast ({ i64, [27 x i8] }* @.str.15 to i8*), %struct.UiNode* %351)
  %352 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %353 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %354 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %353)
  %355 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %354, i32 100)
  %356 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %355, i32 100)
  %357 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %356, i32 500)
  %358 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %359 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %358)
  %360 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %359, double 0x3FF0000000000000)
  %361 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %360, i32 200)
  %362 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %357, %struct.UiNode* %361)
  %363 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %364 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %363)
  %365 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %364, i32 100)
  %366 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %362, %struct.UiNode* %365)
  call void @show(%struct.Ui* %352, i8* bitcast ({ i64, [18 x i8] }* @.str.16 to i8*), %struct.UiNode* %366)
  %367 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %368 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %369 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %368)
  %370 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %369)
  %371 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %370, i32 150)
  %372 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %371, i32 100)
  %373 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %374 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %373)
  %375 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %374, i32 50)
  %376 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %372, %struct.UiNode* %375)
  %377 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %378 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %377)
  %379 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %378, i32 50)
  %380 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %376, %struct.UiNode* %379)
  call void @show(%struct.Ui* %367, i8* bitcast ({ i64, [37 x i8] }* @.str.17 to i8*), %struct.UiNode* %380)
  %381 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %382 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %383 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %382)
  %384 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %383)
  %385 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %384, i32 100)
  %386 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %387 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %386)
  %388 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %387, i32 50)
  %389 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %388, i32 50)
  %390 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %389, i32 55)
  %391 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %385, %struct.UiNode* %390)
  %392 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %393 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %392)
  %394 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %393, i32 50)
  %395 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %394, i32 50)
  %396 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %395, i32 55)
  %397 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %391, %struct.UiNode* %396)
  call void @show(%struct.Ui* %381, i8* bitcast ({ i64, [55 x i8] }* @.str.18 to i8*), %struct.UiNode* %397)
  %398 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %399 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %400 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %399)
  %401 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %402 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %401)
  %403 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %402)
  %404 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %403)
  %405 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %406 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %405)
  %407 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %406, i32 100)
  %408 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %409 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %408)
  %410 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %409, i32 100)
  %411 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %410, i32 100)
  %412 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %407, %struct.UiNode* %411)
  %413 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %404, %struct.UiNode* %412)
  %414 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %400, %struct.UiNode* %413)
  %415 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %416 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %415)
  %417 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %416, i32 100)
  %418 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %417, i32 100)
  %419 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %414, %struct.UiNode* %418)
  call void @show(%struct.Ui* %398, i8* bitcast ({ i64, [31 x i8] }* @.str.19 to i8*), %struct.UiNode* %419)
  %420 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %421 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %422 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %421)
  %423 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %422)
  %424 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %423, i32 200)
  %425 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %426 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %425)
  %427 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %426, i32 40)
  %428 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %427, i32 20)
  %429 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %428, double 0x0000000000000000)
  %430 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %424, %struct.UiNode* %429)
  %431 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %432 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %431)
  %433 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %432, i32 40)
  %434 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %433, i32 20)
  %435 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %434, double 0x0000000000000000)
  %436 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %430, %struct.UiNode* %435)
  %437 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %438 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %437)
  %439 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %438, i32 40)
  %440 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %439, i32 20)
  %441 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %440, double 0x0000000000000000)
  %442 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %436, %struct.UiNode* %441)
  %443 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %444 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %443)
  %445 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %444, i32 40)
  %446 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %445, i32 20)
  %447 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %446, double 0x0000000000000000)
  %448 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %442, %struct.UiNode* %447)
  %449 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %450 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %449)
  %451 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %450, i32 40)
  %452 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %451, i32 20)
  %453 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %452, double 0x0000000000000000)
  %454 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %448, %struct.UiNode* %453)
  %455 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %456 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %455)
  %457 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %456, i32 40)
  %458 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %457, i32 20)
  %459 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %458, double 0x0000000000000000)
  %460 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %454, %struct.UiNode* %459)
  %461 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %462 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %461)
  %463 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %462, i32 40)
  %464 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %463, i32 20)
  %465 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %464, double 0x0000000000000000)
  %466 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %460, %struct.UiNode* %465)
  %467 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %468 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %467)
  %469 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %468, i32 40)
  %470 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %469, i32 20)
  %471 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %470, double 0x0000000000000000)
  %472 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %466, %struct.UiNode* %471)
  %473 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %474 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %473)
  %475 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %474, i32 40)
  %476 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %475, i32 20)
  %477 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %476, double 0x0000000000000000)
  %478 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %472, %struct.UiNode* %477)
  %479 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %480 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %479)
  %481 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %480, i32 40)
  %482 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %481, i32 20)
  %483 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %482, double 0x0000000000000000)
  %484 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %478, %struct.UiNode* %483)
  %485 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %486 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %485)
  %487 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %486, i32 40)
  %488 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %487, i32 20)
  %489 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %488, double 0x0000000000000000)
  %490 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %484, %struct.UiNode* %489)
  %491 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %492 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %491)
  %493 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %492, i32 40)
  %494 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %493, i32 20)
  %495 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %494, double 0x0000000000000000)
  %496 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %490, %struct.UiNode* %495)
  %497 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %498 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %497)
  %499 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %498, i32 40)
  %500 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %499, i32 20)
  %501 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %500, double 0x0000000000000000)
  %502 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %496, %struct.UiNode* %501)
  %503 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %504 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %503)
  %505 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %504, i32 40)
  %506 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %505, i32 20)
  %507 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %506, double 0x0000000000000000)
  %508 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %502, %struct.UiNode* %507)
  %509 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %510 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %509)
  %511 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %510, i32 40)
  %512 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %511, i32 20)
  %513 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %512, double 0x0000000000000000)
  %514 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %508, %struct.UiNode* %513)
  %515 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %516 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %515)
  %517 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %516, i32 40)
  %518 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %517, i32 20)
  %519 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %518, double 0x0000000000000000)
  %520 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %514, %struct.UiNode* %519)
  %521 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %522 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %521)
  %523 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %522, i32 40)
  %524 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %523, i32 20)
  %525 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %524, double 0x0000000000000000)
  %526 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %520, %struct.UiNode* %525)
  %527 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %528 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %527)
  %529 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %528, i32 40)
  %530 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %529, i32 20)
  %531 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %530, double 0x0000000000000000)
  %532 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %526, %struct.UiNode* %531)
  %533 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %534 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %533)
  %535 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %534, i32 40)
  %536 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %535, i32 20)
  %537 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %536, double 0x0000000000000000)
  %538 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %532, %struct.UiNode* %537)
  %539 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %540 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %539)
  %541 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %540, i32 40)
  %542 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %541, i32 20)
  %543 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %542, double 0x0000000000000000)
  %544 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %538, %struct.UiNode* %543)
  call void @show(%struct.Ui* %420, i8* bitcast ({ i64, [28 x i8] }* @.str.20 to i8*), %struct.UiNode* %544)
  %545 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %546 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %547 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %546)
  %548 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %549 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %548)
  %550 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %549, i32 100)
  %551 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %550, i32 100)
  %552 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %547, %struct.UiNode* %551)
  call void @show(%struct.Ui* %545, i8* bitcast ({ i64, [11 x i8] }* @.str.21 to i8*), %struct.UiNode* %552)
  %553 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %554 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %555 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %554)
  %556 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %555)
  %557 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %556, i32 100)
  %558 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %557, i32 100)
  %559 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %560 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %559)
  %561 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %560, i32 30)
  %562 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %561, i32 31)
  %563 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %558, %struct.UiNode* %562)
  %564 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %565 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %564)
  %566 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %565, i32 30)
  %567 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %566, i32 32)
  %568 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %563, %struct.UiNode* %567)
  %569 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %570 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %569)
  %571 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %570, i32 30)
  %572 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %571, i32 33)
  %573 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %568, %struct.UiNode* %572)
  %574 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %575 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %574)
  %576 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %575, i32 30)
  %577 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %576, i32 34)
  %578 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %573, %struct.UiNode* %577)
  call void @show(%struct.Ui* %553, i8* bitcast ({ i64, [12 x i8] }* @.str.22 to i8*), %struct.UiNode* %578)
  %579 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %580 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %581 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %580)
  %582 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %581)
  %583 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %582, i32 400)
  %584 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %583, i32 150)
  %585 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %586 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %585)
  %587 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %586)
  %588 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %589 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %588)
  %590 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %589, i32 60)
  %591 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %590, i32 100)
  %592 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %587, %struct.UiNode* %591)
  %593 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %594 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %593)
  %595 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %594, i32 60)
  %596 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %595, i32 100)
  %597 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %592, %struct.UiNode* %596)
  %598 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %584, %struct.UiNode* %597)
  call void @show(%struct.Ui* %579, i8* bitcast ({ i64, [62 x i8] }* @.str.23 to i8*), %struct.UiNode* %598)
  %599 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %600 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %601 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %600)
  %602 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %601, i32 300)
  %603 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %602, i32 500)
  %604 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %605 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %604)
  %606 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %605)
  %607 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %606, i32 300)
  %608 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %609 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %608, i8* bitcast ({ i64, [22 x i8] }* @.str.25 to i8*))
  %610 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %609, double 0x0000000000000000)
  %611 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %610, double 0x4059000000000000)
  %612 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %607, %struct.UiNode* %611)
  %613 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %614 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %613, i8* bitcast ({ i64, [22 x i8] }* @.str.25 to i8*))
  %615 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %612, %struct.UiNode* %614)
  %616 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %603, %struct.UiNode* %615)
  call void @show(%struct.Ui* %599, i8* bitcast ({ i64, [45 x i8] }* @.str.24 to i8*), %struct.UiNode* %616)
  %617 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %618 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %619 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %618)
  %620 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %619, i32 300)
  %621 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %622 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %621)
  %623 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %622)
  %624 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %623, i32 300)
  %625 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %626 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %625, i8* bitcast ({ i64, [22 x i8] }* @.str.25 to i8*))
  %627 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %626, double 0x0000000000000000)
  %628 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %627, double 0x4059000000000000)
  %629 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %624, %struct.UiNode* %628)
  %630 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %631 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %630, i8* bitcast ({ i64, [22 x i8] }* @.str.25 to i8*))
  %632 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %629, %struct.UiNode* %631)
  %633 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %620, %struct.UiNode* %632)
  call void @show(%struct.Ui* %617, i8* bitcast ({ i64, [47 x i8] }* @.str.26 to i8*), %struct.UiNode* %633)
  %634 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %635 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %636 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %635)
  %637 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %638 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %637)
  %639 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %640 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %639)
  %641 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %640, i32 100)
  %642 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %641, i32 100)
  %643 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %638, %struct.UiNode* %642)
  %644 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %636, %struct.UiNode* %643)
  call void @show(%struct.Ui* %634, i8* bitcast ({ i64, [16 x i8] }* @.str.27 to i8*), %struct.UiNode* %644)
  %645 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %646 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %647 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %646)
  %648 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %647, i32 500)
  %649 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %648, i32 500)
  %650 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %651 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %650)
  %652 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %651)
  %653 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %652, i32 70)
  %654 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %655 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %654)
  %656 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %657 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %656)
  %658 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %657, i32 40)
  %659 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %658, i32 40)
  %660 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %655, %struct.UiNode* %659)
  %661 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %653, %struct.UiNode* %660)
  %662 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %663 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %662)
  %664 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %663, i32 10)
  %665 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %666 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %665)
  %667 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %666, i32 40)
  %668 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %667, i32 40)
  %669 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %664, %struct.UiNode* %668)
  %670 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %661, %struct.UiNode* %669)
  %671 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %649, %struct.UiNode* %670)
  call void @show(%struct.Ui* %645, i8* bitcast ({ i64, [44 x i8] }* @.str.28 to i8*), %struct.UiNode* %671)
  %672 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %673 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %674 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %673)
  %675 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %674, i32 500)
  %676 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %675, i32 500)
  %677 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %678 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %677)
  %679 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %678)
  %680 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %679, i32 85)
  %681 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %682 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %681)
  %683 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %684 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %683)
  %685 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %684, i32 40)
  %686 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %685, i32 40)
  %687 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %682, %struct.UiNode* %686)
  %688 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %680, %struct.UiNode* %687)
  %689 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %690 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %689)
  %691 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %690, i32 10)
  %692 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %693 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %692)
  %694 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %693, i32 40)
  %695 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %694, i32 40)
  %696 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %691, %struct.UiNode* %695)
  %697 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %688, %struct.UiNode* %696)
  %698 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %676, %struct.UiNode* %697)
  call void @show(%struct.Ui* %672, i8* bitcast ({ i64, [50 x i8] }* @.str.29 to i8*), %struct.UiNode* %698)
  %699 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %700 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %701 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %700)
  %702 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %701)
  %703 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %702, i32 100)
  %704 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %703, i32 100)
  %705 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %706 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %705)
  %707 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %706, i32 30)
  %708 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %707, i32 31)
  %709 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %704, %struct.UiNode* %708)
  %710 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %711 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %710)
  %712 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %711, i32 30)
  %713 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %712, i32 32)
  %714 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %709, %struct.UiNode* %713)
  %715 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %716 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %715)
  %717 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %716, i32 30)
  %718 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %717, i32 33)
  %719 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %714, %struct.UiNode* %718)
  %720 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %721 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %720)
  %722 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %721, i32 30)
  %723 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %722, i32 34)
  %724 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %719, %struct.UiNode* %723)
  call void @show(%struct.Ui* %699, i8* bitcast ({ i64, [20 x i8] }* @.str.30 to i8*), %struct.UiNode* %724)
  %725 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %726 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %727 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %726)
  %728 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %727)
  %729 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %728)
  %730 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %729, i32 200)
  %731 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %730, i32 100)
  %732 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %733 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %732)
  %734 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %733, i32 30)
  %735 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %734, i32 10)
  %736 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %731, %struct.UiNode* %735)
  %737 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %738 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %737)
  %739 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %738, i32 30)
  %740 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %739, i32 20)
  %741 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %736, %struct.UiNode* %740)
  %742 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %743 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %742)
  %744 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %743, i32 30)
  %745 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %744, i32 30)
  %746 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %741, %struct.UiNode* %745)
  %747 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %748 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %747)
  %749 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %748, i32 30)
  %750 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %749, i32 40)
  %751 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %746, %struct.UiNode* %750)
  %752 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %753 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %752)
  %754 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %753, i32 30)
  %755 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %754, i32 50)
  %756 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %751, %struct.UiNode* %755)
  call void @show(%struct.Ui* %725, i8* bitcast ({ i64, [31 x i8] }* @.str.31 to i8*), %struct.UiNode* %756)
  %757 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %758 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %759 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %758)
  %760 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %759)
  %761 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %760, i32 100)
  %762 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %763 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %762)
  %764 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %763, i32 31)
  %765 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %764, i32 30)
  %766 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %761, %struct.UiNode* %765)
  %767 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %768 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %767)
  %769 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %768, i32 32)
  %770 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %769, i32 30)
  %771 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %766, %struct.UiNode* %770)
  %772 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %773 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %772)
  %774 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %773, i32 33)
  %775 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %774, i32 30)
  %776 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %771, %struct.UiNode* %775)
  %777 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %778 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %777)
  %779 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %778, i32 34)
  %780 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %779, i32 30)
  %781 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %776, %struct.UiNode* %780)
  call void @show(%struct.Ui* %757, i8* bitcast ({ i64, [17 x i8] }* @.str.32 to i8*), %struct.UiNode* %781)
  %782 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %783 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %784 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %783)
  %785 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %784)
  %786 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %785)
  %787 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %786, i32 100)
  %788 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %789 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %788)
  %790 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %789, i32 30)
  %791 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %790, i32 10)
  %792 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %787, %struct.UiNode* %791)
  %793 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %794 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %793)
  %795 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %794, i32 30)
  %796 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %795, i32 20)
  %797 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %792, %struct.UiNode* %796)
  %798 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %799 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %798)
  %800 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %799, i32 30)
  %801 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %800, i32 30)
  %802 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %797, %struct.UiNode* %801)
  %803 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %804 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %803)
  %805 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %804, i32 30)
  %806 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %805, i32 40)
  %807 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %802, %struct.UiNode* %806)
  %808 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %809 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %808)
  %810 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %809, i32 30)
  %811 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %810, i32 50)
  %812 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %807, %struct.UiNode* %811)
  call void @show(%struct.Ui* %782, i8* bitcast ({ i64, [38 x i8] }* @.str.33 to i8*), %struct.UiNode* %812)
  %813 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %814 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %815 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %814)
  %816 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %815)
  %817 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %816)
  %818 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %817, i32 100)
  %819 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %820 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %819)
  %821 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %820, i32 30)
  %822 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %821, i32 10)
  %823 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %818, %struct.UiNode* %822)
  %824 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %825 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %824)
  %826 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %825, i32 30)
  %827 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %826, i32 20)
  %828 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %823, %struct.UiNode* %827)
  %829 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %830 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %829)
  %831 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %830, i32 30)
  %832 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %831, i32 30)
  %833 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %828, %struct.UiNode* %832)
  %834 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %835 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %834)
  %836 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %835, i32 30)
  %837 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %836, i32 40)
  %838 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %833, %struct.UiNode* %837)
  %839 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %840 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %839)
  %841 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %840, i32 30)
  %842 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %841, i32 50)
  %843 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %838, %struct.UiNode* %842)
  call void @show(%struct.Ui* %813, i8* bitcast ({ i64, [42 x i8] }* @.str.34 to i8*), %struct.UiNode* %843)
  %844 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %845 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %846 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %845)
  %847 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %846)
  %848 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %847)
  %849 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %848, i32 100)
  %850 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %851 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %850)
  %852 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %851, i32 30)
  %853 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %852, i32 10)
  %854 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %849, %struct.UiNode* %853)
  %855 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %856 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %855)
  %857 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %856, i32 30)
  %858 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %857, i32 20)
  %859 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %854, %struct.UiNode* %858)
  %860 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %861 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %860)
  %862 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %861, i32 30)
  %863 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %862, i32 30)
  %864 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %859, %struct.UiNode* %863)
  %865 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %866 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %865)
  %867 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %866, i32 30)
  %868 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %867, i32 40)
  %869 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %864, %struct.UiNode* %868)
  %870 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %871 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %870)
  %872 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %871, i32 30)
  %873 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %872, i32 50)
  %874 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %869, %struct.UiNode* %873)
  call void @show(%struct.Ui* %844, i8* bitcast ({ i64, [44 x i8] }* @.str.35 to i8*), %struct.UiNode* %874)
  %875 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %876 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %877 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %876)
  %878 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %877)
  %879 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %878)
  %880 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %879, i32 100)
  %881 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %882 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %881)
  %883 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %882, i32 30)
  %884 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %883, i32 10)
  %885 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %880, %struct.UiNode* %884)
  %886 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %887 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %886)
  %888 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %887, i32 30)
  %889 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %888, i32 20)
  %890 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %885, %struct.UiNode* %889)
  %891 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %892 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %891)
  %893 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %892, i32 30)
  %894 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %893, i32 30)
  %895 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %890, %struct.UiNode* %894)
  %896 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %897 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %896)
  %898 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %897, i32 30)
  %899 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %898, i32 40)
  %900 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %895, %struct.UiNode* %899)
  %901 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %902 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %901)
  %903 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %902, i32 30)
  %904 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %903, i32 50)
  %905 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %900, %struct.UiNode* %904)
  call void @show(%struct.Ui* %875, i8* bitcast ({ i64, [39 x i8] }* @.str.36 to i8*), %struct.UiNode* %905)
  %906 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %907 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %908 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %907)
  %909 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %908)
  %910 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %909)
  %911 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %910, i32 40)
  %912 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %911, i32 40)
  %913 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %914 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %913)
  %915 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %914, double 0x0000000000000000)
  %916 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %915, i32 40)
  %917 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %916, i32 30)
  %918 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %912, %struct.UiNode* %917)
  %919 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %920 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %919)
  %921 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %920, double 0x0000000000000000)
  %922 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %921, i32 40)
  %923 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %922, i32 30)
  %924 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %918, %struct.UiNode* %923)
  call void @show(%struct.Ui* %906, i8* bitcast ({ i64, [48 x i8] }* @.str.37 to i8*), %struct.UiNode* %924)
  %925 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %926 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %927 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %926)
  %928 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %927)
  %929 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %928)
  %930 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %929, i32 300)
  %931 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %932 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %931)
  %933 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %932, i32 30)
  %934 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %933, i32 10)
  %935 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %930, %struct.UiNode* %934)
  %936 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %937 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %936)
  %938 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %937, i32 30)
  %939 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %938, i32 20)
  %940 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %935, %struct.UiNode* %939)
  %941 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %942 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %941)
  %943 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %942, i32 30)
  %944 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %943, i32 30)
  %945 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %940, %struct.UiNode* %944)
  %946 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %947 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %946)
  %948 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %947, i32 30)
  %949 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %948, i32 40)
  %950 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %945, %struct.UiNode* %949)
  %951 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %952 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %951)
  %953 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %952, i32 30)
  %954 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %953, i32 50)
  %955 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %950, %struct.UiNode* %954)
  call void @show(%struct.Ui* %925, i8* bitcast ({ i64, [44 x i8] }* @.str.38 to i8*), %struct.UiNode* %955)
  %956 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %957 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %958 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %957)
  %959 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %958)
  %960 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %959, i32 100)
  %961 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %962 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %961)
  %963 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %962, i32 31)
  %964 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %963, i32 30)
  %965 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %960, %struct.UiNode* %964)
  %966 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %967 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %966)
  %968 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %967, i32 32)
  %969 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %968, i32 30)
  %970 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %965, %struct.UiNode* %969)
  %971 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %972 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %971)
  %973 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %972, i32 33)
  %974 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %973, i32 30)
  %975 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %970, %struct.UiNode* %974)
  %976 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %977 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %976)
  %978 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %977, i32 34)
  %979 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %978, i32 30)
  %980 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %975, %struct.UiNode* %979)
  call void @show(%struct.Ui* %956, i8* bitcast ({ i64, [9 x i8] }* @.str.39 to i8*), %struct.UiNode* %980)
  %981 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %982 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %983 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %982)
  %984 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %983)
  %985 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %984)
  %986 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %985, i32 100)
  %987 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %988 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %987)
  %989 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %988, i32 30)
  %990 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %989, i32 10)
  %991 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %986, %struct.UiNode* %990)
  %992 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %993 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %992)
  %994 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %993, i32 30)
  %995 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %994, i32 20)
  %996 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %991, %struct.UiNode* %995)
  %997 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %998 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %997)
  %999 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %998, i32 30)
  %1000 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %999, i32 30)
  %1001 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %996, %struct.UiNode* %1000)
  %1002 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1003 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1002)
  %1004 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1003, i32 30)
  %1005 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1004, i32 30)
  %1006 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1001, %struct.UiNode* %1005)
  call void @show(%struct.Ui* %981, i8* bitcast ({ i64, [28 x i8] }* @.str.40 to i8*), %struct.UiNode* %1006)
  %1007 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1008 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1009 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1008)
  %1010 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1009)
  %1011 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %1010)
  %1012 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1011, i32 100)
  %1013 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1014 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1013)
  %1015 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1014, i32 30)
  %1016 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1015, i32 10)
  %1017 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1012, %struct.UiNode* %1016)
  %1018 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1019 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1018)
  %1020 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1019, i32 30)
  %1021 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1020, i32 20)
  %1022 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1017, %struct.UiNode* %1021)
  %1023 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1024 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1023)
  %1025 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1024, i32 30)
  %1026 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1025, i32 30)
  %1027 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1022, %struct.UiNode* %1026)
  %1028 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1029 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1028)
  %1030 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1029, i32 30)
  %1031 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1030, i32 30)
  %1032 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1027, %struct.UiNode* %1031)
  call void @show(%struct.Ui* %1007, i8* bitcast ({ i64, [30 x i8] }* @.str.41 to i8*), %struct.UiNode* %1032)
  %1033 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1034 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1035 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1034)
  %1036 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1035)
  %1037 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %1036)
  %1038 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %1037)
  %1039 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %1038)
  %1040 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1039, i32 700)
  %1041 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1040, i32 500)
  %1042 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1043 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1042)
  %1044 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1043, i32 100)
  %1045 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1044, i32 500)
  %1046 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %1045, i32 200)
  %1047 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1041, %struct.UiNode* %1046)
  %1048 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1049 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1048)
  %1050 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1049, i32 200)
  %1051 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1050, i32 200)
  %1052 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %1051, i32 20)
  %1053 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1047, %struct.UiNode* %1052)
  %1054 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1055 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1054)
  %1056 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1055, i32 100)
  %1057 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1056, i32 100)
  %1058 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1053, %struct.UiNode* %1057)
  call void @show(%struct.Ui* %1033, i8* bitcast ({ i64, [26 x i8] }* @.str.42 to i8*), %struct.UiNode* %1058)
  %1059 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1060 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1061 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1060)
  %1062 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1061)
  %1063 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %1062)
  %1064 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %1063)
  %1065 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %1064)
  %1066 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1065, i32 700)
  %1067 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1066, i32 500)
  %1068 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1069 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1068)
  %1070 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1069, double 0x3FF0000000000000)
  %1071 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1070, double 0x0000000000000000)
  %1072 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1071, i32 100)
  %1073 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1072, i32 500)
  %1074 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %1073, i32 200)
  %1075 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1067, %struct.UiNode* %1074)
  %1076 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1077 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1076)
  %1078 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1077, double 0x3FF0000000000000)
  %1079 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1078, double 0x0000000000000000)
  %1080 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1079, i32 200)
  %1081 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1080, i32 200)
  %1082 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %1081, i32 20)
  %1083 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1075, %struct.UiNode* %1082)
  %1084 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1085 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1084)
  %1086 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1085, i32 100)
  %1087 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1086, i32 100)
  %1088 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1083, %struct.UiNode* %1087)
  call void @show(%struct.Ui* %1059, i8* bitcast ({ i64, [31 x i8] }* @.str.43 to i8*), %struct.UiNode* %1088)
  %1089 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1090 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1091 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1090)
  %1092 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %1091)
  %1093 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1092, i32 200)
  %1094 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1093, i32 200)
  %1095 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1096 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1095)
  %1097 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1096)
  %1098 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1099 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1098)
  %1100 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1099, i32 150)
  %1101 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1100, i32 80)
  %1102 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1097, %struct.UiNode* %1101)
  %1103 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1104 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1103)
  %1105 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1104, i32 80)
  %1106 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1105, i32 80)
  %1107 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1102, %struct.UiNode* %1106)
  %1108 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1094, %struct.UiNode* %1107)
  call void @show(%struct.Ui* %1089, i8* bitcast ({ i64, [38 x i8] }* @.str.44 to i8*), %struct.UiNode* %1108)
  %1109 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1110 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1111 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1110)
  %1112 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %1111)
  %1113 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1112, i32 200)
  %1114 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1113, i32 200)
  %1115 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1116 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1115)
  %1117 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1116)
  %1118 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1119 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1118)
  %1120 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1119, i32 150)
  %1121 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1120, i32 80)
  %1122 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1117, %struct.UiNode* %1121)
  %1123 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1124 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1123)
  %1125 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1124, i32 80)
  %1126 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1125, i32 80)
  %1127 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1122, %struct.UiNode* %1126)
  %1128 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1114, %struct.UiNode* %1127)
  call void @show(%struct.Ui* %1109, i8* bitcast ({ i64, [40 x i8] }* @.str.45 to i8*), %struct.UiNode* %1128)
  %1129 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1130 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1131 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1130)
  %1132 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1131)
  %1133 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1132, i32 200)
  %1134 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1133, i32 200)
  %1135 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1136 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1135)
  %1137 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1136)
  %1138 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1139 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1138)
  %1140 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1139, i32 150)
  %1141 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1140, i32 80)
  %1142 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1137, %struct.UiNode* %1141)
  %1143 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1144 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1143)
  %1145 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1144, i32 80)
  %1146 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1145, i32 80)
  %1147 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1142, %struct.UiNode* %1146)
  %1148 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1134, %struct.UiNode* %1147)
  call void @show(%struct.Ui* %1129, i8* bitcast ({ i64, [42 x i8] }* @.str.46 to i8*), %struct.UiNode* %1148)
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
