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

@.str.0 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"flex_basis_and_main_dimen_set_when_flexing\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"flex_basis_flex_grow_column\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"flex_basis_flex_grow_row\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"flex_basis_flex_shrink_column\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"flex_basis_flex_shrink_row\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"flex_basis_larger_than_content_column\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"flex_basis_larger_than_content_row\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"flex_basis_overrides_main_size\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [67 x i8] } { i64 66, [67 x i8] c"flex_basis_slightly_smaller_then_content_with_flex_grow_large_size\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"flex_basis_smaller_than_content_column\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"flex_basis_smaller_than_content_row\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"flex_basis_smaller_than_main_dimen_column\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"flex_basis_smaller_than_main_dimen_row\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"flex_basis_smaller_then_content_with_flex_grow_large_size\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"flex_basis_smaller_then_content_with_flex_grow_small_size\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"flex_basis_smaller_then_content_with_flex_grow_unconstraint_size\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"flex_basis_smaller_then_content_with_flex_grow_very_large_size\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"flex_basis_unconstraint_column\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"flex_basis_unconstraint_row\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"flex_basis_zero_undefined_main_size\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"flex_grow_child\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"flex_grow_flex_basis_percent_min_max\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"flex_grow_flex_shrink_negative_margin_intrinsic_column\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"flex_grow_height_maximized\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"flex_grow_in_at_most_container\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"flex_grow_less_than_factor_one\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"flex_grow_negative_margin_intrinsic_column\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"flex_grow_padding_auto_size_column\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"flex_grow_padding_auto_size_row\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"flex_grow_root_minimized\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"flex_grow_shrink_at_most\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"flex_grow_to_min\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"flex_grow_within_constrained_max_column\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"flex_grow_within_constrained_max_row\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"flex_grow_within_constrained_max_width\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"flex_grow_within_constrained_min_column\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"flex_grow_within_constrained_min_max_column\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"flex_grow_within_constrained_min_row\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"flex_grow_within_max_width\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"flex_shrink_by_outer_margin_with_max_size\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"flex_shrink_flex_grow_child_flex_shrink_other_child\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"flex_shrink_flex_grow_row\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"flex_shrink_to_zero\00" }, align 8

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
  %3 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %2)
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 100)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %6, double 0x3FF0000000000000)
  %8 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %7, i32 10)
  %9 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %8, i32 50)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %9, i32 50)
  %11 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %4, %struct.UiNode* %10)
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %12)
  %14 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %13, double 0x3FF0000000000000)
  %15 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %14, i32 10)
  %16 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %15, i32 0)
  %17 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %16, i32 50)
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %17)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [43 x i8] }* @.str.0 to i8*), %struct.UiNode* %18)
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %20)
  %22 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %21, i32 100)
  %23 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %22, i32 100)
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %24)
  %26 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %25, double 0x3FF0000000000000)
  %27 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %26, i32 50)
  %28 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %23, %struct.UiNode* %27)
  %29 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %30 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %29)
  %31 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %30, double 0x3FF0000000000000)
  %32 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %28, %struct.UiNode* %31)
  call void @show(%struct.Ui* %19, i8* bitcast ({ i64, [28 x i8] }* @.str.1 to i8*), %struct.UiNode* %32)
  %33 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %34)
  %36 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %35, i32 100)
  %37 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %36, i32 100)
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %38)
  %40 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %39, double 0x3FF0000000000000)
  %41 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %40, i32 50)
  %42 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %37, %struct.UiNode* %41)
  %43 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %44 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %43)
  %45 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %44, double 0x3FF0000000000000)
  %46 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %42, %struct.UiNode* %45)
  call void @show(%struct.Ui* %33, i8* bitcast ({ i64, [25 x i8] }* @.str.2 to i8*), %struct.UiNode* %46)
  %47 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %48 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %49 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %48)
  %50 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %49, i32 100)
  %51 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %50, i32 100)
  %52 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %53 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %52)
  %54 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %53, i32 100)
  %55 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %51, %struct.UiNode* %54)
  %56 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %57 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %56)
  %58 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %57, i32 50)
  %59 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %55, %struct.UiNode* %58)
  call void @show(%struct.Ui* %47, i8* bitcast ({ i64, [30 x i8] }* @.str.3 to i8*), %struct.UiNode* %59)
  %60 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %61 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %62 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %61)
  %63 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %62, i32 100)
  %64 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %63, i32 100)
  %65 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %66 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %65)
  %67 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %66, i32 100)
  %68 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %64, %struct.UiNode* %67)
  %69 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %70 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %69)
  %71 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %70, i32 50)
  %72 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %68, %struct.UiNode* %71)
  call void @show(%struct.Ui* %60, i8* bitcast ({ i64, [27 x i8] }* @.str.4 to i8*), %struct.UiNode* %72)
  %73 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %74 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %75 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %74)
  %76 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %75, i32 100)
  %77 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %78 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %77)
  %79 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %78, i32 50)
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %80)
  %82 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %81, i32 100)
  %83 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %82, i32 10)
  %84 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %79, %struct.UiNode* %83)
  %85 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %76, %struct.UiNode* %84)
  call void @show(%struct.Ui* %73, i8* bitcast ({ i64, [38 x i8] }* @.str.5 to i8*), %struct.UiNode* %85)
  %86 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %87 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %88 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %87)
  %89 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %88, i32 100)
  %90 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %91 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %90)
  %92 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %91, i32 50)
  %93 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %94 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %93)
  %95 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %94, i32 10)
  %96 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %95, i32 100)
  %97 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %92, %struct.UiNode* %96)
  %98 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %89, %struct.UiNode* %97)
  call void @show(%struct.Ui* %86, i8* bitcast ({ i64, [35 x i8] }* @.str.6 to i8*), %struct.UiNode* %98)
  %99 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %100 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %101 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %100)
  %102 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %101, i32 100)
  %103 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %102, i32 100)
  %104 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %105 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %104)
  %106 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %105, double 0x3FF0000000000000)
  %107 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %106, i32 50)
  %108 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %107, i32 20)
  %109 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %103, %struct.UiNode* %108)
  %110 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %111 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %110)
  %112 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %111, double 0x3FF0000000000000)
  %113 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %112, i32 10)
  %114 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %109, %struct.UiNode* %113)
  %115 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %116 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %115)
  %117 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %116, double 0x3FF0000000000000)
  %118 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %117, i32 10)
  %119 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %114, %struct.UiNode* %118)
  call void @show(%struct.Ui* %99, i8* bitcast ({ i64, [31 x i8] }* @.str.7 to i8*), %struct.UiNode* %119)
  %120 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %121 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %122 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %121)
  %123 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %122, i32 100)
  %124 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %125 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %124)
  %126 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %125, double 0x3FF0000000000000)
  %127 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %126, i32 60)
  %128 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %129 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %128)
  %130 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %129, i32 70)
  %131 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %130, i32 100)
  %132 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %127, %struct.UiNode* %131)
  %133 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %123, %struct.UiNode* %132)
  %134 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %135 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %134)
  %136 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %135, double 0x3FF0000000000000)
  %137 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %136, i32 0)
  %138 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %139 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %138)
  %140 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %139, i32 20)
  %141 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %140, i32 100)
  %142 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %137, %struct.UiNode* %141)
  %143 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %133, %struct.UiNode* %142)
  call void @show(%struct.Ui* %120, i8* bitcast ({ i64, [67 x i8] }* @.str.8 to i8*), %struct.UiNode* %143)
  %144 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %145 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %146 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %145)
  %147 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %146, i32 100)
  %148 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %149 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %148)
  %150 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %149, i32 50)
  %151 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %152 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %151)
  %153 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %152, i32 100)
  %154 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %153, i32 100)
  %155 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %150, %struct.UiNode* %154)
  %156 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %147, %struct.UiNode* %155)
  call void @show(%struct.Ui* %144, i8* bitcast ({ i64, [39 x i8] }* @.str.9 to i8*), %struct.UiNode* %156)
  %157 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %158 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %159 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %158)
  %160 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %159, i32 100)
  %161 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %162 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %161)
  %163 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %162, i32 50)
  %164 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %165 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %164)
  %166 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %165, i32 100)
  %167 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %166, i32 100)
  %168 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %163, %struct.UiNode* %167)
  %169 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %160, %struct.UiNode* %168)
  call void @show(%struct.Ui* %157, i8* bitcast ({ i64, [36 x i8] }* @.str.10 to i8*), %struct.UiNode* %169)
  %170 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %171 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %172 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %171)
  %173 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %172, i32 100)
  %174 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %175 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %174)
  %176 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %175, i32 10)
  %177 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %176, i32 50)
  %178 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %177, i32 50)
  %179 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %173, %struct.UiNode* %178)
  call void @show(%struct.Ui* %170, i8* bitcast ({ i64, [42 x i8] }* @.str.11 to i8*), %struct.UiNode* %179)
  %180 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %181 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %182 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %181)
  %183 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %182, i32 100)
  %184 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %185 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %184)
  %186 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %185, i32 10)
  %187 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %186, i32 50)
  %188 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %187, i32 50)
  %189 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %183, %struct.UiNode* %188)
  call void @show(%struct.Ui* %180, i8* bitcast ({ i64, [39 x i8] }* @.str.12 to i8*), %struct.UiNode* %189)
  %190 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %191 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %192 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %191)
  %193 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %192, i32 100)
  %194 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %195 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %194)
  %196 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %195, double 0x3FF0000000000000)
  %197 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %196, i32 0)
  %198 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %199 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %198)
  %200 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %199, i32 70)
  %201 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %200, i32 100)
  %202 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %197, %struct.UiNode* %201)
  %203 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %193, %struct.UiNode* %202)
  %204 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %205 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %204)
  %206 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %205, double 0x3FF0000000000000)
  %207 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %206, i32 0)
  %208 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %209 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %208)
  %210 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %209, i32 20)
  %211 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %210, i32 100)
  %212 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %207, %struct.UiNode* %211)
  %213 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %203, %struct.UiNode* %212)
  call void @show(%struct.Ui* %190, i8* bitcast ({ i64, [58 x i8] }* @.str.13 to i8*), %struct.UiNode* %213)
  %214 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %215 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %216 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %215)
  %217 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %216, i32 10)
  %218 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %219 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %218)
  %220 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %219, double 0x3FF0000000000000)
  %221 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %220, i32 0)
  %222 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %223 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %222)
  %224 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %223, i32 70)
  %225 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %224, i32 100)
  %226 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %221, %struct.UiNode* %225)
  %227 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %217, %struct.UiNode* %226)
  %228 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %229 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %228)
  %230 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %229, double 0x3FF0000000000000)
  %231 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %230, i32 0)
  %232 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %233 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %232)
  %234 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %233, i32 20)
  %235 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %234, i32 100)
  %236 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %231, %struct.UiNode* %235)
  %237 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %227, %struct.UiNode* %236)
  call void @show(%struct.Ui* %214, i8* bitcast ({ i64, [58 x i8] }* @.str.14 to i8*), %struct.UiNode* %237)
  %238 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %239 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %240 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %239)
  %241 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %242 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %241)
  %243 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %242, double 0x3FF0000000000000)
  %244 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %243, i32 0)
  %245 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %246 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %245)
  %247 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %246, i32 70)
  %248 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %247, i32 100)
  %249 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %244, %struct.UiNode* %248)
  %250 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %240, %struct.UiNode* %249)
  %251 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %252 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %251)
  %253 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %252, double 0x3FF0000000000000)
  %254 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %253, i32 0)
  %255 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %256 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %255)
  %257 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %256, i32 20)
  %258 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %257, i32 100)
  %259 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %254, %struct.UiNode* %258)
  %260 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %250, %struct.UiNode* %259)
  call void @show(%struct.Ui* %238, i8* bitcast ({ i64, [65 x i8] }* @.str.15 to i8*), %struct.UiNode* %260)
  %261 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %262 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %263 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %262)
  %264 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %263, i32 200)
  %265 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %266 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %265)
  %267 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %266, double 0x3FF0000000000000)
  %268 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %267, i32 0)
  %269 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %270 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %269)
  %271 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %270, i32 70)
  %272 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %271, i32 100)
  %273 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %268, %struct.UiNode* %272)
  %274 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %264, %struct.UiNode* %273)
  %275 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %276 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %275)
  %277 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %276, double 0x3FF0000000000000)
  %278 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %277, i32 0)
  %279 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %280 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %279)
  %281 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %280, i32 20)
  %282 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %281, i32 100)
  %283 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %278, %struct.UiNode* %282)
  %284 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %274, %struct.UiNode* %283)
  call void @show(%struct.Ui* %261, i8* bitcast ({ i64, [63 x i8] }* @.str.16 to i8*), %struct.UiNode* %284)
  %285 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %286 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %287 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %286)
  %288 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %289 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %288)
  %290 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %289, i32 50)
  %291 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %290, i32 100)
  %292 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %287, %struct.UiNode* %291)
  call void @show(%struct.Ui* %285, i8* bitcast ({ i64, [31 x i8] }* @.str.17 to i8*), %struct.UiNode* %292)
  %293 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %294 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %295 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %294)
  %296 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %297 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %296)
  %298 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %297, i32 50)
  %299 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %298, i32 100)
  %300 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %295, %struct.UiNode* %299)
  call void @show(%struct.Ui* %293, i8* bitcast ({ i64, [28 x i8] }* @.str.18 to i8*), %struct.UiNode* %300)
  %301 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %302 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %303 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %302)
  %304 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %305 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %304)
  %306 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %305, i32 0)
  %307 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %308 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %307)
  %309 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %308, i32 100)
  %310 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %309, i32 50)
  %311 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %306, %struct.UiNode* %310)
  %312 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %303, %struct.UiNode* %311)
  call void @show(%struct.Ui* %301, i8* bitcast ({ i64, [36 x i8] }* @.str.19 to i8*), %struct.UiNode* %312)
  %313 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %314 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %315 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %314)
  %316 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %317 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %316)
  %318 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %317, double 0x3FF0000000000000)
  %319 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %318, i32 0)
  %320 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %319, i32 100)
  %321 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %315, %struct.UiNode* %320)
  call void @show(%struct.Ui* %313, i8* bitcast ({ i64, [16 x i8] }* @.str.20 to i8*), %struct.UiNode* %321)
  %322 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %323 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %324 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %323)
  %325 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %324, i32 120)
  %326 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %327 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %326)
  %328 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %327, double 0x3FF0000000000000)
  %329 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %328, double 0x0000000000000000)
  %330 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %329, i32 0)
  %331 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %330, i32 20)
  %332 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %331, i32 60)
  %333 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %325, %struct.UiNode* %332)
  %334 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %335 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %334)
  %336 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %335, double 0x3FF0000000000000)
  %337 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %336, double 0x0000000000000000)
  %338 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %337, double 0x4049000000000000)
  %339 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %338, i32 20)
  %340 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %339, i32 20)
  %341 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %340, i32 20)
  %342 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %333, %struct.UiNode* %341)
  call void @show(%struct.Ui* %322, i8* bitcast ({ i64, [37 x i8] }* @.str.21 to i8*), %struct.UiNode* %342)
  %343 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %344 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %345 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %344)
  %346 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %345, i32 300)
  %347 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %348 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %347)
  %349 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %348, double 0x3FF0000000000000)
  %350 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %349, i32 100)
  %351 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %350, i32 100)
  %352 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %351, i32 -24)
  %353 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %346, %struct.UiNode* %352)
  call void @show(%struct.Ui* %343, i8* bitcast ({ i64, [55 x i8] }* @.str.22 to i8*), %struct.UiNode* %353)
  %354 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %355 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %356 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %355)
  %357 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %356, i32 100)
  %358 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %357, i32 500)
  %359 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %360 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %359)
  %361 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %360, double 0x3FF0000000000000)
  %362 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %361, i32 100)
  %363 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %362, i32 500)
  %364 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %365 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %364)
  %366 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %365, double 0x3FF0000000000000)
  %367 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %366, i32 200)
  %368 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %363, %struct.UiNode* %367)
  %369 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %370 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %369)
  %371 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %370, i32 100)
  %372 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %368, %struct.UiNode* %371)
  %373 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %358, %struct.UiNode* %372)
  call void @show(%struct.Ui* %354, i8* bitcast ({ i64, [27 x i8] }* @.str.23 to i8*), %struct.UiNode* %373)
  %374 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %375 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %376 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %375)
  %377 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %376)
  %378 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %377, i32 100)
  %379 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %378, i32 100)
  %380 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %381 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %380)
  %382 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %383 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %382)
  %384 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %383, double 0x3FF0000000000000)
  %385 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %384, i32 0)
  %386 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %381, %struct.UiNode* %385)
  %387 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %379, %struct.UiNode* %386)
  call void @show(%struct.Ui* %374, i8* bitcast ({ i64, [31 x i8] }* @.str.24 to i8*), %struct.UiNode* %387)
  %388 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %389 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %390 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %389)
  %391 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %390, i32 500)
  %392 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %391, i32 200)
  %393 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %394 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %393)
  %395 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %394, double 0x3FC999999999999A)
  %396 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %395, double 0x0000000000000000)
  %397 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %396, i32 40)
  %398 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %392, %struct.UiNode* %397)
  %399 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %400 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %399)
  %401 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %400, double 0x3FC999999999999A)
  %402 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %401, double 0x0000000000000000)
  %403 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %398, %struct.UiNode* %402)
  %404 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %405 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %404)
  %406 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %405, double 0x3FD999999999999A)
  %407 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %406, double 0x0000000000000000)
  %408 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %403, %struct.UiNode* %407)
  call void @show(%struct.Ui* %388, i8* bitcast ({ i64, [31 x i8] }* @.str.25 to i8*), %struct.UiNode* %408)
  %409 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %410 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %411 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %410)
  %412 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %411, i32 300)
  %413 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %414 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %413)
  %415 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %414, double 0x3FF0000000000000)
  %416 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %415, double 0x0000000000000000)
  %417 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %416, i32 100)
  %418 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %417, i32 100)
  %419 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %418, i32 -24)
  %420 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %412, %struct.UiNode* %419)
  call void @show(%struct.Ui* %409, i8* bitcast ({ i64, [43 x i8] }* @.str.26 to i8*), %struct.UiNode* %420)
  %421 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %422 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %423 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %422)
  %424 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %423, i32 100)
  %425 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %426 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %425)
  %427 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %426, double 0x3FF0000000000000)
  %428 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %427, i32 50)
  %429 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %428, i32 10)
  %430 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %424, %struct.UiNode* %429)
  %431 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %432 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %431)
  %433 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %432, i32 50)
  %434 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %433, i32 10)
  %435 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %430, %struct.UiNode* %434)
  call void @show(%struct.Ui* %421, i8* bitcast ({ i64, [35 x i8] }* @.str.27 to i8*), %struct.UiNode* %435)
  %436 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %437 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %438 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %437)
  %439 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %438, i32 100)
  %440 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %441 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %440)
  %442 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %441, double 0x3FF0000000000000)
  %443 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %442, i32 10)
  %444 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %443, i32 50)
  %445 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %439, %struct.UiNode* %444)
  %446 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %447 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %446)
  %448 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %447, i32 10)
  %449 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %448, i32 50)
  %450 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %445, %struct.UiNode* %449)
  call void @show(%struct.Ui* %436, i8* bitcast ({ i64, [32 x i8] }* @.str.28 to i8*), %struct.UiNode* %450)
  %451 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %452 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %453 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %452)
  %454 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %453, i32 100)
  %455 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %454, i32 100)
  %456 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %455, i32 500)
  %457 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %458 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %457)
  %459 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %458, double 0x3FF0000000000000)
  %460 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %459, i32 100)
  %461 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %460, i32 500)
  %462 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %463 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %462)
  %464 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %463, double 0x3FF0000000000000)
  %465 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %464, i32 200)
  %466 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %461, %struct.UiNode* %465)
  %467 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %468 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %467)
  %469 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %468, i32 100)
  %470 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %466, %struct.UiNode* %469)
  %471 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %456, %struct.UiNode* %470)
  call void @show(%struct.Ui* %451, i8* bitcast ({ i64, [25 x i8] }* @.str.29 to i8*), %struct.UiNode* %471)
  %472 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %473 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %474 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %473)
  %475 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %474, i32 100)
  %476 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %475, i32 100)
  %477 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %478 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %477)
  %479 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %480 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %479)
  %481 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %480, double 0x3FF0000000000000)
  %482 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %478, %struct.UiNode* %481)
  %483 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %476, %struct.UiNode* %482)
  call void @show(%struct.Ui* %472, i8* bitcast ({ i64, [25 x i8] }* @.str.30 to i8*), %struct.UiNode* %483)
  %484 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %485 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %486 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %485)
  %487 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %486, i32 100)
  %488 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %487, i32 100)
  %489 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %488, i32 500)
  %490 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %491 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %490)
  %492 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %491, double 0x3FF0000000000000)
  %493 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %489, %struct.UiNode* %492)
  %494 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %495 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %494)
  %496 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %495, i32 50)
  %497 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %493, %struct.UiNode* %496)
  call void @show(%struct.Ui* %484, i8* bitcast ({ i64, [17 x i8] }* @.str.31 to i8*), %struct.UiNode* %497)
  %498 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %499 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %500 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %499)
  %501 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %500, i32 100)
  %502 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %501, i32 100)
  %503 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %504 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %503)
  %505 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %504, i32 100)
  %506 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %502, %struct.UiNode* %505)
  %507 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %508 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %507)
  %509 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %508, i32 50)
  %510 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %506, %struct.UiNode* %509)
  call void @show(%struct.Ui* %498, i8* bitcast ({ i64, [40 x i8] }* @.str.32 to i8*), %struct.UiNode* %510)
  %511 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %512 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %513 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %512)
  %514 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %513, i32 200)
  %515 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %516 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %515)
  %517 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %516, i32 100)
  %518 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %517, i32 100)
  %519 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %520 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %519)
  %521 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %520, i32 100)
  %522 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %518, %struct.UiNode* %521)
  %523 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %524 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %523)
  %525 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %524, i32 50)
  %526 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %522, %struct.UiNode* %525)
  %527 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %514, %struct.UiNode* %526)
  call void @show(%struct.Ui* %511, i8* bitcast ({ i64, [37 x i8] }* @.str.33 to i8*), %struct.UiNode* %527)
  %528 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %529 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %530 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %529)
  %531 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %530, i32 200)
  %532 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %531, i32 100)
  %533 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %534 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %533)
  %535 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %534, i32 300)
  %536 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %537 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %536)
  %538 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %537, double 0x3FF0000000000000)
  %539 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %538, i32 20)
  %540 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %535, %struct.UiNode* %539)
  %541 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %532, %struct.UiNode* %540)
  call void @show(%struct.Ui* %528, i8* bitcast ({ i64, [39 x i8] }* @.str.34 to i8*), %struct.UiNode* %541)
  %542 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %543 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %544 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %543)
  %545 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %544, i32 100)
  %546 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %547 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %546)
  %548 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %547, double 0x3FF0000000000000)
  %549 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %545, %struct.UiNode* %548)
  %550 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %551 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %550)
  %552 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %551, i32 50)
  %553 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %549, %struct.UiNode* %552)
  call void @show(%struct.Ui* %542, i8* bitcast ({ i64, [40 x i8] }* @.str.35 to i8*), %struct.UiNode* %553)
  %554 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %555 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %556 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %555)
  %557 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %556, i32 100)
  %558 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %557, i32 200)
  %559 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %560 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %559)
  %561 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %560, double 0x3FF0000000000000)
  %562 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %558, %struct.UiNode* %561)
  %563 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %564 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %563)
  %565 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %564, i32 50)
  %566 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %562, %struct.UiNode* %565)
  call void @show(%struct.Ui* %554, i8* bitcast ({ i64, [44 x i8] }* @.str.36 to i8*), %struct.UiNode* %566)
  %567 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %568 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %569 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %568)
  %570 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %569, i32 100)
  %571 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %570, i32 100)
  %572 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %573 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %572)
  %574 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %573, double 0x3FF0000000000000)
  %575 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %571, %struct.UiNode* %574)
  %576 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %577 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %576)
  %578 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %577, i32 50)
  %579 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %575, %struct.UiNode* %578)
  call void @show(%struct.Ui* %567, i8* bitcast ({ i64, [37 x i8] }* @.str.37 to i8*), %struct.UiNode* %579)
  %580 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %581 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %582 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %581)
  %583 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %582, i32 200)
  %584 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %583, i32 100)
  %585 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %586 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %585)
  %587 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %586, i32 100)
  %588 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %589 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %588)
  %590 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %589, double 0x3FF0000000000000)
  %591 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %590, i32 20)
  %592 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %587, %struct.UiNode* %591)
  %593 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %584, %struct.UiNode* %592)
  call void @show(%struct.Ui* %580, i8* bitcast ({ i64, [27 x i8] }* @.str.38 to i8*), %struct.UiNode* %593)
  %594 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %595 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %596 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %595)
  %597 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %596, i32 100)
  %598 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %597, i32 80)
  %599 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %600 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %599)
  %601 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %600, i32 20)
  %602 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %601, i32 20)
  %603 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %602, i32 100)
  %604 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %598, %struct.UiNode* %603)
  call void @show(%struct.Ui* %594, i8* bitcast ({ i64, [42 x i8] }* @.str.39 to i8*), %struct.UiNode* %604)
  %605 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %606 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %607 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %606)
  %608 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %607, i32 500)
  %609 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %608, i32 500)
  %610 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %611 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %610)
  %612 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %611, i32 500)
  %613 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %612, i32 100)
  %614 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %609, %struct.UiNode* %613)
  %615 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %616 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %615)
  %617 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %616, double 0x3FF0000000000000)
  %618 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %617, i32 500)
  %619 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %618, i32 100)
  %620 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %614, %struct.UiNode* %619)
  call void @show(%struct.Ui* %605, i8* bitcast ({ i64, [52 x i8] }* @.str.40 to i8*), %struct.UiNode* %620)
  %621 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %622 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %623 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %622)
  %624 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %623, i32 500)
  %625 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %624, i32 500)
  %626 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %627 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %626)
  %628 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %627, i32 500)
  %629 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %628, i32 100)
  %630 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %625, %struct.UiNode* %629)
  %631 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %632 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %631)
  %633 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %632, i32 500)
  %634 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %633, i32 100)
  %635 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %630, %struct.UiNode* %634)
  call void @show(%struct.Ui* %621, i8* bitcast ({ i64, [26 x i8] }* @.str.41 to i8*), %struct.UiNode* %635)
  %636 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %637 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %638 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %637)
  %639 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %638, i32 75)
  %640 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %641 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %640)
  %642 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %641, double 0x0000000000000000)
  %643 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %642, i32 50)
  %644 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %643, i32 50)
  %645 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %639, %struct.UiNode* %644)
  %646 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %647 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %646)
  %648 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %647, i32 50)
  %649 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %648, i32 50)
  %650 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %645, %struct.UiNode* %649)
  %651 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %652 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %651)
  %653 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %652, double 0x0000000000000000)
  %654 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %653, i32 50)
  %655 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %654, i32 50)
  %656 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %650, %struct.UiNode* %655)
  call void @show(%struct.Ui* %636, i8* bitcast ({ i64, [20 x i8] }* @.str.42 to i8*), %struct.UiNode* %656)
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
