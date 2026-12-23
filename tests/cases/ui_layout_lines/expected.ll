%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$$TextBuf = type { %struct.UiNode*, i32, %struct.Ref$$TextBuf*, i1 }
%struct.Frame = type { %struct.UiNode*, double, double, double, double, double, double, double, double, i32, i32, i32, i32, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Measured = type { double, double, double }
%struct.Cells$$Binding$bool$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$bool = type { %struct.UiNode*, i32, %struct.Ref$bool*, i1 }
%struct.Text = type { %struct.Ref$$TextBuf* }
%struct.Cells$$Binding$f64$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$f64 = type { %struct.UiNode*, i32, %struct.Ref$f64*, i1 }
%struct.Cells$$Binding$i32$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$i32 = type { %struct.UiNode*, i32, %struct.Ref$i32*, i1 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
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
@.str.20 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"wrap_child\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"wrap_column\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"wrap_column_auto_height_does_not_wrap_against_available_space\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"wrap_column_definite_main_size_percent_basis\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"HHHHHHHHHH HHHHHHHHHH\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"wrap_column_indefinite_main_size_percent_basis\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"wrap_grandchild\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"wrap_nodes_with_content_sizing_margin_cross\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"wrap_nodes_with_content_sizing_overflowing_margin\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"wrap_reverse_column\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"wrap_reverse_column_fixed_size\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"wrap_reverse_row\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"wrap_reverse_row_align_content_center\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"wrap_reverse_row_align_content_flex_start\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"wrap_reverse_row_align_content_space_around\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"wrap_reverse_row_align_content_stretch\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"wrap_reverse_row_align_content_stretch_overflow\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"wrap_reverse_row_single_line_different_size\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"wrap_row\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"wrap_row_align_items_center\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"wrap_row_align_items_flex_end\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"wrapped_column_max_height\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"wrapped_column_max_height_flex\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"wrapped_row_within_align_items_center\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"wrapped_row_within_align_items_flex_end\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"wrapped_row_within_align_items_flex_start\00" }, align 8

declare noundef nonnull align 8 dereferenceable(72) %struct.Ui* @fixtures() #0
declare void @show(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #0
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(72), i32 noundef, i32 noundef) #0
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(72), i1 noundef zeroext) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(128) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(72), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #2
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(128) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #1
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #1
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #0
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #1
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #0
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #0
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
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
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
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
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(160)) #1
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(160) nocapture) #1
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #3
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #1
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #3
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef) #3
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture) #3
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef) #1
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #1
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef) #1
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef) #1
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef) #1
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #3
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i32 noundef) #1
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, double noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.splice(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.set(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Text.get(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Text.dispose(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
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
  %423 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %424 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %423)
  %425 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %424, i32 100)
  %426 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %425, i32 100)
  %427 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %422, %struct.UiNode* %426)
  call void @show(%struct.Ui* %420, i8* bitcast ({ i64, [11 x i8] }* @.str.20 to i8*), %struct.UiNode* %427)
  %428 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %429 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %430 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %429)
  %431 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %430)
  %432 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %431, i32 100)
  %433 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %432, i32 100)
  %434 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %435 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %434)
  %436 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %435, i32 30)
  %437 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %436, i32 31)
  %438 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %433, %struct.UiNode* %437)
  %439 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %440 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %439)
  %441 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %440, i32 30)
  %442 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %441, i32 32)
  %443 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %438, %struct.UiNode* %442)
  %444 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %445 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %444)
  %446 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %445, i32 30)
  %447 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %446, i32 33)
  %448 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %443, %struct.UiNode* %447)
  %449 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %450 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %449)
  %451 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %450, i32 30)
  %452 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %451, i32 34)
  %453 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %448, %struct.UiNode* %452)
  call void @show(%struct.Ui* %428, i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), %struct.UiNode* %453)
  %454 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %455 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %456 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %455)
  %457 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %456)
  %458 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %457, i32 400)
  %459 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %458, i32 150)
  %460 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %461 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %460)
  %462 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %461)
  %463 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %464 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %463)
  %465 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %464, i32 60)
  %466 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %465, i32 100)
  %467 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %462, %struct.UiNode* %466)
  %468 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %469 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %468)
  %470 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %469, i32 60)
  %471 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %470, i32 100)
  %472 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %467, %struct.UiNode* %471)
  %473 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %459, %struct.UiNode* %472)
  call void @show(%struct.Ui* %454, i8* bitcast ({ i64, [62 x i8] }* @.str.22 to i8*), %struct.UiNode* %473)
  %474 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %475 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %476 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %475)
  %477 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %476, i32 300)
  %478 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %477, i32 500)
  %479 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %480 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %479)
  %481 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %480)
  %482 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %481, i32 300)
  %483 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %484 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %483, i8* bitcast ({ i64, [22 x i8] }* @.str.24 to i8*))
  %485 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %484, double 0x0000000000000000)
  %486 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %485, double 0x4059000000000000)
  %487 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %482, %struct.UiNode* %486)
  %488 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %489 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %488, i8* bitcast ({ i64, [22 x i8] }* @.str.24 to i8*))
  %490 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %487, %struct.UiNode* %489)
  %491 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %478, %struct.UiNode* %490)
  call void @show(%struct.Ui* %474, i8* bitcast ({ i64, [45 x i8] }* @.str.23 to i8*), %struct.UiNode* %491)
  %492 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %493 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %494 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %493)
  %495 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %494, i32 300)
  %496 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %497 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %496)
  %498 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %497)
  %499 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %498, i32 300)
  %500 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %501 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %500, i8* bitcast ({ i64, [22 x i8] }* @.str.24 to i8*))
  %502 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %501, double 0x0000000000000000)
  %503 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %502, double 0x4059000000000000)
  %504 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %499, %struct.UiNode* %503)
  %505 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %506 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %505, i8* bitcast ({ i64, [22 x i8] }* @.str.24 to i8*))
  %507 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %504, %struct.UiNode* %506)
  %508 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %495, %struct.UiNode* %507)
  call void @show(%struct.Ui* %492, i8* bitcast ({ i64, [47 x i8] }* @.str.25 to i8*), %struct.UiNode* %508)
  %509 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %510 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %511 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %510)
  %512 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %513 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %512)
  %514 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %515 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %514)
  %516 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %515, i32 100)
  %517 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %516, i32 100)
  %518 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %513, %struct.UiNode* %517)
  %519 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %511, %struct.UiNode* %518)
  call void @show(%struct.Ui* %509, i8* bitcast ({ i64, [16 x i8] }* @.str.26 to i8*), %struct.UiNode* %519)
  %520 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %521 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %522 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %521)
  %523 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %522, i32 500)
  %524 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %523, i32 500)
  %525 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %526 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %525)
  %527 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %526)
  %528 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %527, i32 70)
  %529 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %530 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %529)
  %531 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %532 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %531)
  %533 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %532, i32 40)
  %534 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %533, i32 40)
  %535 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %530, %struct.UiNode* %534)
  %536 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %528, %struct.UiNode* %535)
  %537 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %538 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %537)
  %539 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %538, i32 10)
  %540 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %541 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %540)
  %542 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %541, i32 40)
  %543 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %542, i32 40)
  %544 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %539, %struct.UiNode* %543)
  %545 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %536, %struct.UiNode* %544)
  %546 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %524, %struct.UiNode* %545)
  call void @show(%struct.Ui* %520, i8* bitcast ({ i64, [44 x i8] }* @.str.27 to i8*), %struct.UiNode* %546)
  %547 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %548 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %549 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %548)
  %550 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %549, i32 500)
  %551 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %550, i32 500)
  %552 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %553 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %552)
  %554 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %553)
  %555 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %554, i32 85)
  %556 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %557 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %556)
  %558 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %559 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %558)
  %560 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %559, i32 40)
  %561 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %560, i32 40)
  %562 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %557, %struct.UiNode* %561)
  %563 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %555, %struct.UiNode* %562)
  %564 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %565 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %564)
  %566 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %565, i32 10)
  %567 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %568 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %567)
  %569 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %568, i32 40)
  %570 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %569, i32 40)
  %571 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %566, %struct.UiNode* %570)
  %572 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %563, %struct.UiNode* %571)
  %573 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %551, %struct.UiNode* %572)
  call void @show(%struct.Ui* %547, i8* bitcast ({ i64, [50 x i8] }* @.str.28 to i8*), %struct.UiNode* %573)
  %574 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %575 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %576 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %575)
  %577 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %576)
  %578 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %577, i32 100)
  %579 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %578, i32 100)
  %580 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %581 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %580)
  %582 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %581, i32 30)
  %583 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %582, i32 31)
  %584 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %579, %struct.UiNode* %583)
  %585 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %586 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %585)
  %587 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %586, i32 30)
  %588 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %587, i32 32)
  %589 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %584, %struct.UiNode* %588)
  %590 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %591 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %590)
  %592 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %591, i32 30)
  %593 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %592, i32 33)
  %594 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %589, %struct.UiNode* %593)
  %595 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %596 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %595)
  %597 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %596, i32 30)
  %598 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %597, i32 34)
  %599 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %594, %struct.UiNode* %598)
  call void @show(%struct.Ui* %574, i8* bitcast ({ i64, [20 x i8] }* @.str.29 to i8*), %struct.UiNode* %599)
  %600 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %601 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %602 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %601)
  %603 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %602)
  %604 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %603)
  %605 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %604, i32 200)
  %606 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %605, i32 100)
  %607 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %608 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %607)
  %609 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %608, i32 30)
  %610 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %609, i32 10)
  %611 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %606, %struct.UiNode* %610)
  %612 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %613 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %612)
  %614 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %613, i32 30)
  %615 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %614, i32 20)
  %616 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %611, %struct.UiNode* %615)
  %617 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %618 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %617)
  %619 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %618, i32 30)
  %620 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %619, i32 30)
  %621 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %616, %struct.UiNode* %620)
  %622 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %623 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %622)
  %624 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %623, i32 30)
  %625 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %624, i32 40)
  %626 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %621, %struct.UiNode* %625)
  %627 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %628 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %627)
  %629 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %628, i32 30)
  %630 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %629, i32 50)
  %631 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %626, %struct.UiNode* %630)
  call void @show(%struct.Ui* %600, i8* bitcast ({ i64, [31 x i8] }* @.str.30 to i8*), %struct.UiNode* %631)
  %632 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %633 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %634 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %633)
  %635 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %634)
  %636 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %635, i32 100)
  %637 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %638 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %637)
  %639 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %638, i32 31)
  %640 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %639, i32 30)
  %641 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %636, %struct.UiNode* %640)
  %642 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %643 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %642)
  %644 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %643, i32 32)
  %645 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %644, i32 30)
  %646 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %641, %struct.UiNode* %645)
  %647 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %648 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %647)
  %649 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %648, i32 33)
  %650 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %649, i32 30)
  %651 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %646, %struct.UiNode* %650)
  %652 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %653 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %652)
  %654 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %653, i32 34)
  %655 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %654, i32 30)
  %656 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %651, %struct.UiNode* %655)
  call void @show(%struct.Ui* %632, i8* bitcast ({ i64, [17 x i8] }* @.str.31 to i8*), %struct.UiNode* %656)
  %657 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %658 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %659 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %658)
  %660 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %659)
  %661 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %660)
  %662 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %661, i32 100)
  %663 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %664 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %663)
  %665 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %664, i32 30)
  %666 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %665, i32 10)
  %667 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %662, %struct.UiNode* %666)
  %668 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %669 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %668)
  %670 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %669, i32 30)
  %671 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %670, i32 20)
  %672 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %667, %struct.UiNode* %671)
  %673 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %674 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %673)
  %675 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %674, i32 30)
  %676 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %675, i32 30)
  %677 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %672, %struct.UiNode* %676)
  %678 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %679 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %678)
  %680 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %679, i32 30)
  %681 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %680, i32 40)
  %682 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %677, %struct.UiNode* %681)
  %683 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %684 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %683)
  %685 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %684, i32 30)
  %686 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %685, i32 50)
  %687 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %682, %struct.UiNode* %686)
  call void @show(%struct.Ui* %657, i8* bitcast ({ i64, [38 x i8] }* @.str.32 to i8*), %struct.UiNode* %687)
  %688 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %689 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %690 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %689)
  %691 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %690)
  %692 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %691)
  %693 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %692, i32 100)
  %694 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %695 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %694)
  %696 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %695, i32 30)
  %697 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %696, i32 10)
  %698 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %693, %struct.UiNode* %697)
  %699 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %700 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %699)
  %701 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %700, i32 30)
  %702 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %701, i32 20)
  %703 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %698, %struct.UiNode* %702)
  %704 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %705 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %704)
  %706 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %705, i32 30)
  %707 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %706, i32 30)
  %708 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %703, %struct.UiNode* %707)
  %709 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %710 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %709)
  %711 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %710, i32 30)
  %712 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %711, i32 40)
  %713 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %708, %struct.UiNode* %712)
  %714 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %715 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %714)
  %716 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %715, i32 30)
  %717 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %716, i32 50)
  %718 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %713, %struct.UiNode* %717)
  call void @show(%struct.Ui* %688, i8* bitcast ({ i64, [42 x i8] }* @.str.33 to i8*), %struct.UiNode* %718)
  %719 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %720 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %721 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %720)
  %722 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %721)
  %723 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %722)
  %724 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %723, i32 100)
  %725 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %726 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %725)
  %727 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %726, i32 30)
  %728 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %727, i32 10)
  %729 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %724, %struct.UiNode* %728)
  %730 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %731 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %730)
  %732 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %731, i32 30)
  %733 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %732, i32 20)
  %734 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %729, %struct.UiNode* %733)
  %735 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %736 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %735)
  %737 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %736, i32 30)
  %738 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %737, i32 30)
  %739 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %734, %struct.UiNode* %738)
  %740 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %741 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %740)
  %742 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %741, i32 30)
  %743 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %742, i32 40)
  %744 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %739, %struct.UiNode* %743)
  %745 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %746 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %745)
  %747 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %746, i32 30)
  %748 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %747, i32 50)
  %749 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %744, %struct.UiNode* %748)
  call void @show(%struct.Ui* %719, i8* bitcast ({ i64, [44 x i8] }* @.str.34 to i8*), %struct.UiNode* %749)
  %750 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %751 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %752 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %751)
  %753 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %752)
  %754 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %753)
  %755 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %754, i32 100)
  %756 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %757 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %756)
  %758 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %757, i32 30)
  %759 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %758, i32 10)
  %760 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %755, %struct.UiNode* %759)
  %761 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %762 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %761)
  %763 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %762, i32 30)
  %764 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %763, i32 20)
  %765 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %760, %struct.UiNode* %764)
  %766 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %767 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %766)
  %768 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %767, i32 30)
  %769 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %768, i32 30)
  %770 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %765, %struct.UiNode* %769)
  %771 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %772 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %771)
  %773 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %772, i32 30)
  %774 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %773, i32 40)
  %775 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %770, %struct.UiNode* %774)
  %776 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %777 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %776)
  %778 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %777, i32 30)
  %779 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %778, i32 50)
  %780 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %775, %struct.UiNode* %779)
  call void @show(%struct.Ui* %750, i8* bitcast ({ i64, [39 x i8] }* @.str.35 to i8*), %struct.UiNode* %780)
  %781 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %782 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %783 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %782)
  %784 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %783)
  %785 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %784)
  %786 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %785, i32 40)
  %787 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %786, i32 40)
  %788 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %789 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %788)
  %790 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %789, double 0x0000000000000000)
  %791 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %790, i32 40)
  %792 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %791, i32 30)
  %793 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %787, %struct.UiNode* %792)
  %794 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %795 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %794)
  %796 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %795, double 0x0000000000000000)
  %797 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %796, i32 40)
  %798 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %797, i32 30)
  %799 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %793, %struct.UiNode* %798)
  call void @show(%struct.Ui* %781, i8* bitcast ({ i64, [48 x i8] }* @.str.36 to i8*), %struct.UiNode* %799)
  %800 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %801 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %802 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %801)
  %803 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %802)
  %804 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %803)
  %805 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %804, i32 300)
  %806 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %807 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %806)
  %808 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %807, i32 30)
  %809 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %808, i32 10)
  %810 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %805, %struct.UiNode* %809)
  %811 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %812 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %811)
  %813 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %812, i32 30)
  %814 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %813, i32 20)
  %815 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %810, %struct.UiNode* %814)
  %816 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %817 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %816)
  %818 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %817, i32 30)
  %819 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %818, i32 30)
  %820 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %815, %struct.UiNode* %819)
  %821 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %822 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %821)
  %823 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %822, i32 30)
  %824 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %823, i32 40)
  %825 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %820, %struct.UiNode* %824)
  %826 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %827 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %826)
  %828 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %827, i32 30)
  %829 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %828, i32 50)
  %830 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %825, %struct.UiNode* %829)
  call void @show(%struct.Ui* %800, i8* bitcast ({ i64, [44 x i8] }* @.str.37 to i8*), %struct.UiNode* %830)
  %831 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %832 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %833 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %832)
  %834 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %833)
  %835 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %834, i32 100)
  %836 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %837 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %836)
  %838 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %837, i32 31)
  %839 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %838, i32 30)
  %840 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %835, %struct.UiNode* %839)
  %841 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %842 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %841)
  %843 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %842, i32 32)
  %844 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %843, i32 30)
  %845 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %840, %struct.UiNode* %844)
  %846 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %847 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %846)
  %848 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %847, i32 33)
  %849 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %848, i32 30)
  %850 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %845, %struct.UiNode* %849)
  %851 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %852 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %851)
  %853 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %852, i32 34)
  %854 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %853, i32 30)
  %855 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %850, %struct.UiNode* %854)
  call void @show(%struct.Ui* %831, i8* bitcast ({ i64, [9 x i8] }* @.str.38 to i8*), %struct.UiNode* %855)
  %856 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %857 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %858 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %857)
  %859 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %858)
  %860 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %859)
  %861 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %860, i32 100)
  %862 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %863 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %862)
  %864 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %863, i32 30)
  %865 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %864, i32 10)
  %866 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %861, %struct.UiNode* %865)
  %867 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %868 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %867)
  %869 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %868, i32 30)
  %870 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %869, i32 20)
  %871 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %866, %struct.UiNode* %870)
  %872 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %873 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %872)
  %874 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %873, i32 30)
  %875 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %874, i32 30)
  %876 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %871, %struct.UiNode* %875)
  %877 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %878 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %877)
  %879 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %878, i32 30)
  %880 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %879, i32 30)
  %881 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %876, %struct.UiNode* %880)
  call void @show(%struct.Ui* %856, i8* bitcast ({ i64, [28 x i8] }* @.str.39 to i8*), %struct.UiNode* %881)
  %882 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %883 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %884 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %883)
  %885 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %884)
  %886 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %885)
  %887 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %886, i32 100)
  %888 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %889 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %888)
  %890 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %889, i32 30)
  %891 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %890, i32 10)
  %892 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %887, %struct.UiNode* %891)
  %893 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %894 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %893)
  %895 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %894, i32 30)
  %896 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %895, i32 20)
  %897 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %892, %struct.UiNode* %896)
  %898 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %899 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %898)
  %900 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %899, i32 30)
  %901 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %900, i32 30)
  %902 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %897, %struct.UiNode* %901)
  %903 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %904 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %903)
  %905 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %904, i32 30)
  %906 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %905, i32 30)
  %907 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %902, %struct.UiNode* %906)
  call void @show(%struct.Ui* %882, i8* bitcast ({ i64, [30 x i8] }* @.str.40 to i8*), %struct.UiNode* %907)
  %908 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %909 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %910 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %909)
  %911 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %910)
  %912 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %911)
  %913 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %912)
  %914 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %913)
  %915 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %914, i32 700)
  %916 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %915, i32 500)
  %917 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %918 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %917)
  %919 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %918, i32 100)
  %920 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %919, i32 500)
  %921 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %920, i32 200)
  %922 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %916, %struct.UiNode* %921)
  %923 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %924 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %923)
  %925 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %924, i32 200)
  %926 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %925, i32 200)
  %927 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %926, i32 20)
  %928 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %922, %struct.UiNode* %927)
  %929 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %930 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %929)
  %931 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %930, i32 100)
  %932 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %931, i32 100)
  %933 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %928, %struct.UiNode* %932)
  call void @show(%struct.Ui* %908, i8* bitcast ({ i64, [26 x i8] }* @.str.41 to i8*), %struct.UiNode* %933)
  %934 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %935 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %936 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %935)
  %937 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %936)
  %938 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %937)
  %939 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %938)
  %940 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %939)
  %941 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %940, i32 700)
  %942 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %941, i32 500)
  %943 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %944 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %943)
  %945 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %944, double 0x3FF0000000000000)
  %946 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %945, double 0x0000000000000000)
  %947 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %946, i32 100)
  %948 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %947, i32 500)
  %949 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %948, i32 200)
  %950 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %942, %struct.UiNode* %949)
  %951 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %952 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %951)
  %953 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %952, double 0x3FF0000000000000)
  %954 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %953, double 0x0000000000000000)
  %955 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %954, i32 200)
  %956 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %955, i32 200)
  %957 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %956, i32 20)
  %958 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %950, %struct.UiNode* %957)
  %959 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %960 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %959)
  %961 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %960, i32 100)
  %962 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %961, i32 100)
  %963 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %958, %struct.UiNode* %962)
  call void @show(%struct.Ui* %934, i8* bitcast ({ i64, [31 x i8] }* @.str.42 to i8*), %struct.UiNode* %963)
  %964 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %965 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %966 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %965)
  %967 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %966)
  %968 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %967, i32 200)
  %969 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %968, i32 200)
  %970 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %971 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %970)
  %972 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %971)
  %973 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %974 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %973)
  %975 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %974, i32 150)
  %976 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %975, i32 80)
  %977 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %972, %struct.UiNode* %976)
  %978 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %979 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %978)
  %980 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %979, i32 80)
  %981 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %980, i32 80)
  %982 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %977, %struct.UiNode* %981)
  %983 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %969, %struct.UiNode* %982)
  call void @show(%struct.Ui* %964, i8* bitcast ({ i64, [38 x i8] }* @.str.43 to i8*), %struct.UiNode* %983)
  %984 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %985 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %986 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %985)
  %987 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %986)
  %988 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %987, i32 200)
  %989 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %988, i32 200)
  %990 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %991 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %990)
  %992 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %991)
  %993 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %994 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %993)
  %995 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %994, i32 150)
  %996 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %995, i32 80)
  %997 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %992, %struct.UiNode* %996)
  %998 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %999 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %998)
  %1000 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %999, i32 80)
  %1001 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1000, i32 80)
  %1002 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %997, %struct.UiNode* %1001)
  %1003 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %989, %struct.UiNode* %1002)
  call void @show(%struct.Ui* %984, i8* bitcast ({ i64, [40 x i8] }* @.str.44 to i8*), %struct.UiNode* %1003)
  %1004 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1005 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1006 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1005)
  %1007 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1006)
  %1008 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1007, i32 200)
  %1009 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1008, i32 200)
  %1010 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1011 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1010)
  %1012 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1011)
  %1013 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1014 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1013)
  %1015 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1014, i32 150)
  %1016 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1015, i32 80)
  %1017 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1012, %struct.UiNode* %1016)
  %1018 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1019 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1018)
  %1020 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1019, i32 80)
  %1021 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1020, i32 80)
  %1022 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1017, %struct.UiNode* %1021)
  %1023 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1009, %struct.UiNode* %1022)
  call void @show(%struct.Ui* %1004, i8* bitcast ({ i64, [42 x i8] }* @.str.45 to i8*), %struct.UiNode* %1023)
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
attributes #2 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
