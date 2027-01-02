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

@.str.0 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"max_height\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"max_height_overrides_height\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"max_height_overrides_height_on_root\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"max_width\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"max_width_overrides_width\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"max_width_overrides_width_on_root\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"min_height\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"min_height_larger_than_height\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"min_height_overrides_height\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"min_height_overrides_height_on_root\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"min_height_overrides_max_height\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"min_height_with_nested_fixed_height\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"min_max_percent_different_width_height\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"min_max_percent_no_width_height\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"min_width\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"min_width_larger_than_width\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"min_width_overrides_max_width\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"min_width_overrides_width\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"min_width_overrides_width_on_root\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"percent_within_flex_grow\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"percentage_container_in_wrapping_container\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"percentage_different_width_height\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"percentage_different_width_height_column\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"percentage_flex_basis\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"percentage_flex_basis_cross\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"percentage_flex_basis_cross_max_height\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"percentage_flex_basis_cross_max_width\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"percentage_flex_basis_cross_min_height\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"percentage_flex_basis_cross_min_width\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"percentage_flex_basis_main_max_height\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"percentage_flex_basis_main_max_width\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"percentage_flex_basis_main_min_width\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"percentage_main_max_height\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"percentage_size_based_on_parent_inner_size\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"percentage_size_of_flex_basis\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"percentage_sizes_should_not_prevent_flex_shrinking\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"percentage_width_height\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"percentage_width_height_undefined_parent_size\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"size_defined_by_child\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"size_defined_by_child_with_border\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"size_defined_by_child_with_padding\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"size_defined_by_grand_child\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"undefined_height_with_min_max\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"undefined_width_with_min_max\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"undefined_width_with_min_max_row\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"width_smaller_then_content_with_flex_grow_large_size\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"width_smaller_then_content_with_flex_grow_small_size\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"width_smaller_then_content_with_flex_grow_unconstraint_size\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"width_smaller_then_content_with_flex_grow_very_large_size\00" }, align 8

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
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 100)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 100)
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %6)
  %8 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %7, i32 10)
  %9 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %8, i32 50)
  %10 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %5, %struct.UiNode* %9)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*), %struct.UiNode* %10)
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %12)
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %15 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %14)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 200)
  %17 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %16, i32 100)
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %13, %struct.UiNode* %17)
  call void @show(%struct.Ui* %11, i8* bitcast ({ i64, [28 x i8] }* @.str.1 to i8*), %struct.UiNode* %18)
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %20)
  %22 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %21, i32 200)
  %23 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %22, i32 100)
  call void @show(%struct.Ui* %19, i8* bitcast ({ i64, [36 x i8] }* @.str.2 to i8*), %struct.UiNode* %23)
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %25)
  %27 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %26, i32 100)
  %28 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %27, i32 100)
  %29 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %30 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %29)
  %31 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %30, i32 10)
  %32 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %31, i32 50)
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %28, %struct.UiNode* %32)
  call void @show(%struct.Ui* %24, i8* bitcast ({ i64, [10 x i8] }* @.str.3 to i8*), %struct.UiNode* %33)
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %35)
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %37)
  %39 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %38, i32 200)
  %40 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %39, i32 100)
  %41 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %36, %struct.UiNode* %40)
  call void @show(%struct.Ui* %34, i8* bitcast ({ i64, [26 x i8] }* @.str.4 to i8*), %struct.UiNode* %41)
  %42 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %43 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %44 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %43)
  %45 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %44, i32 200)
  %46 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %45, i32 100)
  call void @show(%struct.Ui* %42, i8* bitcast ({ i64, [34 x i8] }* @.str.5 to i8*), %struct.UiNode* %46)
  %47 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %48 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %49 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %48)
  %50 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %49, i32 100)
  %51 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %50, i32 100)
  %52 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %53 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %52)
  %54 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %53, double 0x3FF0000000000000)
  %55 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %54, i32 60)
  %56 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %51, %struct.UiNode* %55)
  %57 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %58 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %57)
  %59 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %58, double 0x3FF0000000000000)
  %60 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %56, %struct.UiNode* %59)
  call void @show(%struct.Ui* %47, i8* bitcast ({ i64, [11 x i8] }* @.str.6 to i8*), %struct.UiNode* %60)
  %61 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %62 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %63 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %62)
  %64 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %63, i32 100)
  %65 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %64, i32 100)
  %66 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %67 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %66)
  %68 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %67, i32 25)
  %69 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %68, i32 50)
  %70 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %65, %struct.UiNode* %69)
  call void @show(%struct.Ui* %61, i8* bitcast ({ i64, [30 x i8] }* @.str.7 to i8*), %struct.UiNode* %70)
  %71 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %72 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %73 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %72)
  %74 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %75 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %74)
  %76 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %75, i32 50)
  %77 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %76, i32 100)
  %78 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %73, %struct.UiNode* %77)
  call void @show(%struct.Ui* %71, i8* bitcast ({ i64, [28 x i8] }* @.str.8 to i8*), %struct.UiNode* %78)
  %79 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %80)
  %82 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %81, i32 50)
  %83 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %82, i32 100)
  call void @show(%struct.Ui* %79, i8* bitcast ({ i64, [36 x i8] }* @.str.9 to i8*), %struct.UiNode* %83)
  %84 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %85 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %86 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %85)
  %87 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %88 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %87)
  %89 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %88, i32 100)
  %90 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %89, i32 50)
  %91 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %86, %struct.UiNode* %90)
  call void @show(%struct.Ui* %84, i8* bitcast ({ i64, [32 x i8] }* @.str.10 to i8*), %struct.UiNode* %91)
  %92 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %93 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %94 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %93)
  %95 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %94, i32 320)
  %96 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %95, i32 44)
  %97 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %96, i32 16)
  %98 = call %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* %97, i32 16)
  %99 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %100 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %99)
  %101 = call %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* %100)
  %102 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %101, double 0x0000000000000000)
  %103 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %102, i32 28)
  %104 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %103, i32 8)
  %105 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %104, i32 9)
  %106 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %107 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %106)
  %108 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %107, i32 40)
  %109 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %108, i32 40)
  %110 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %105, %struct.UiNode* %109)
  %111 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %98, %struct.UiNode* %110)
  call void @show(%struct.Ui* %92, i8* bitcast ({ i64, [36 x i8] }* @.str.11 to i8*), %struct.UiNode* %111)
  %112 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %113 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %114 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %113)
  %115 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %114)
  %116 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %115, i32 100)
  %117 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %116, i32 200)
  %118 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %119 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %118, i8* bitcast ({ i64, [1 x i8] }* @.str.13 to i8*))
  %120 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %119, double 0x4024000000000000)
  %121 = call %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* %120, double 0x4024000000000000)
  %122 = call %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* %121, double 0x4024000000000000)
  %123 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %122, double 0x4024000000000000)
  %124 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %117, %struct.UiNode* %123)
  call void @show(%struct.Ui* %112, i8* bitcast ({ i64, [39 x i8] }* @.str.12 to i8*), %struct.UiNode* %124)
  %125 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %126 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %127 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %126)
  %128 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %127)
  %129 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %128, i32 100)
  %130 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %129, i32 100)
  %131 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %132 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %131)
  %133 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %132, double 0x4024000000000000)
  %134 = call %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* %133, double 0x4024000000000000)
  %135 = call %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* %134, double 0x4024000000000000)
  %136 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %135, double 0x4024000000000000)
  %137 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %130, %struct.UiNode* %136)
  call void @show(%struct.Ui* %125, i8* bitcast ({ i64, [32 x i8] }* @.str.14 to i8*), %struct.UiNode* %137)
  %138 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %139 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %140 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %139)
  %141 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %140, i32 100)
  %142 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %141, i32 100)
  %143 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %144 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %143)
  %145 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %144, double 0x3FF0000000000000)
  %146 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %145, i32 60)
  %147 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %142, %struct.UiNode* %146)
  %148 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %149 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %148)
  %150 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %149, double 0x3FF0000000000000)
  %151 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %147, %struct.UiNode* %150)
  call void @show(%struct.Ui* %138, i8* bitcast ({ i64, [10 x i8] }* @.str.15 to i8*), %struct.UiNode* %151)
  %152 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %153 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %154 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %153)
  %155 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %154, i32 100)
  %156 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %155, i32 100)
  %157 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %158 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %157)
  %159 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %158, i32 25)
  %160 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %159, i32 50)
  %161 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %156, %struct.UiNode* %160)
  call void @show(%struct.Ui* %152, i8* bitcast ({ i64, [28 x i8] }* @.str.16 to i8*), %struct.UiNode* %161)
  %162 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %163 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %164 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %163)
  %165 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %166 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %165)
  %167 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %166, i32 100)
  %168 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %167, i32 50)
  %169 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %164, %struct.UiNode* %168)
  call void @show(%struct.Ui* %162, i8* bitcast ({ i64, [30 x i8] }* @.str.17 to i8*), %struct.UiNode* %169)
  %170 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %171 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %172 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %171)
  %173 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %174 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %173)
  %175 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %174, i32 50)
  %176 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %175, i32 100)
  %177 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %172, %struct.UiNode* %176)
  call void @show(%struct.Ui* %170, i8* bitcast ({ i64, [26 x i8] }* @.str.18 to i8*), %struct.UiNode* %177)
  %178 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %179 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %180 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %179)
  %181 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %180, i32 50)
  %182 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %181, i32 100)
  call void @show(%struct.Ui* %178, i8* bitcast ({ i64, [34 x i8] }* @.str.19 to i8*), %struct.UiNode* %182)
  %183 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %184 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %185 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %184)
  %186 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %185, i32 350)
  %187 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %186, i32 100)
  %188 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %189 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %188)
  %190 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %189, i32 100)
  %191 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %187, %struct.UiNode* %190)
  %192 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %193 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %192)
  %194 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %193, double 0x3FF0000000000000)
  %195 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %196 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %195)
  %197 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %196, double 0x4059000000000000)
  %198 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %194, %struct.UiNode* %197)
  %199 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %191, %struct.UiNode* %198)
  %200 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %201 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %200)
  %202 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %201, i32 100)
  %203 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %199, %struct.UiNode* %202)
  call void @show(%struct.Ui* %183, i8* bitcast ({ i64, [25 x i8] }* @.str.20 to i8*), %struct.UiNode* %203)
  %204 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %205 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %206 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %205)
  %207 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %206)
  %208 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %207)
  %209 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %208, i32 200)
  %210 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %209, i32 200)
  %211 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %212 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %211)
  %213 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %214 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %213)
  %215 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %214)
  %216 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %215, double 0x4059000000000000)
  %217 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %218 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %217)
  %219 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %218, i32 50)
  %220 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %219, i32 50)
  %221 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %216, %struct.UiNode* %220)
  %222 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %223 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %222)
  %224 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %223, i32 50)
  %225 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %224, i32 50)
  %226 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %221, %struct.UiNode* %225)
  %227 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %212, %struct.UiNode* %226)
  %228 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %210, %struct.UiNode* %227)
  call void @show(%struct.Ui* %204, i8* bitcast ({ i64, [43 x i8] }* @.str.21 to i8*), %struct.UiNode* %228)
  %229 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %230 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %231 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %230)
  %232 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %231, i32 200)
  %233 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %232, i32 300)
  %234 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %235 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %234)
  %236 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %235, double 0x3FF0000000000000)
  %237 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %236, double 0x403E000000000000)
  %238 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %233, %struct.UiNode* %237)
  %239 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %240 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %239)
  %241 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %240, double 0x403E000000000000)
  %242 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %238, %struct.UiNode* %241)
  call void @show(%struct.Ui* %229, i8* bitcast ({ i64, [34 x i8] }* @.str.22 to i8*), %struct.UiNode* %242)
  %243 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %244 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %245 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %244)
  %246 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %245, i32 200)
  %247 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %246, i32 300)
  %248 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %249 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %248)
  %250 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %249, double 0x3FF0000000000000)
  %251 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %247, %struct.UiNode* %250)
  %252 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %253 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %252)
  %254 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %253, double 0x403E000000000000)
  %255 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %251, %struct.UiNode* %254)
  call void @show(%struct.Ui* %243, i8* bitcast ({ i64, [41 x i8] }* @.str.23 to i8*), %struct.UiNode* %255)
  %256 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %257 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %258 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %257)
  %259 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %258, i32 200)
  %260 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %259, i32 200)
  %261 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %262 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %261)
  %263 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %262, double 0x3FF0000000000000)
  %264 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %263, double 0x4049000000000000)
  %265 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %260, %struct.UiNode* %264)
  %266 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %267 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %266)
  %268 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %267, double 0x3FF0000000000000)
  %269 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %268, double 0x4039000000000000)
  %270 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %265, %struct.UiNode* %269)
  call void @show(%struct.Ui* %256, i8* bitcast ({ i64, [22 x i8] }* @.str.24 to i8*), %struct.UiNode* %270)
  %271 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %272 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %273 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %272)
  %274 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %273, i32 200)
  %275 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %274, i32 400)
  %276 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %277 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %276)
  %278 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %277, double 0x3FF0000000000000)
  %279 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %278, double 0x4049000000000000)
  %280 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %275, %struct.UiNode* %279)
  %281 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %282 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %281)
  %283 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %282, double 0x3FF0000000000000)
  %284 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %283, double 0x4039000000000000)
  %285 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %280, %struct.UiNode* %284)
  call void @show(%struct.Ui* %271, i8* bitcast ({ i64, [28 x i8] }* @.str.25 to i8*), %struct.UiNode* %285)
  %286 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %287 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %288 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %287)
  %289 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %288, i32 200)
  %290 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %289, i32 400)
  %291 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %292 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %291)
  %293 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %292, double 0x3FF0000000000000)
  %294 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %293, double 0x4024000000000000)
  %295 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %294, double 0x404E000000000000)
  %296 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %290, %struct.UiNode* %295)
  %297 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %298 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %297)
  %299 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %298, double 0x4010000000000000)
  %300 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %299, double 0x4024000000000000)
  %301 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %300, double 0x4034000000000000)
  %302 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %296, %struct.UiNode* %301)
  call void @show(%struct.Ui* %286, i8* bitcast ({ i64, [39 x i8] }* @.str.26 to i8*), %struct.UiNode* %302)
  %303 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %304 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %305 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %304)
  %306 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %305, i32 200)
  %307 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %306, i32 400)
  %308 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %309 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %308)
  %310 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %309, double 0x3FF0000000000000)
  %311 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %310, double 0x4024000000000000)
  %312 = call %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* %311, double 0x404E000000000000)
  %313 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %307, %struct.UiNode* %312)
  %314 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %315 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %314)
  %316 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %315, double 0x4010000000000000)
  %317 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %316, double 0x402E000000000000)
  %318 = call %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* %317, double 0x4034000000000000)
  %319 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %313, %struct.UiNode* %318)
  call void @show(%struct.Ui* %303, i8* bitcast ({ i64, [38 x i8] }* @.str.27 to i8*), %struct.UiNode* %319)
  %320 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %321 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %322 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %321)
  %323 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %322, i32 200)
  %324 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %323, i32 400)
  %325 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %326 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %325)
  %327 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %326, double 0x3FF0000000000000)
  %328 = call %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* %327, double 0x404E000000000000)
  %329 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %324, %struct.UiNode* %328)
  %330 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %331 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %330)
  %332 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %331, double 0x4000000000000000)
  %333 = call %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* %332, double 0x4024000000000000)
  %334 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %329, %struct.UiNode* %333)
  call void @show(%struct.Ui* %320, i8* bitcast ({ i64, [39 x i8] }* @.str.28 to i8*), %struct.UiNode* %334)
  %335 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %336 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %337 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %336)
  %338 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %337, i32 200)
  %339 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %338, i32 400)
  %340 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %341 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %340)
  %342 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %341, double 0x3FF0000000000000)
  %343 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %342, double 0x4024000000000000)
  %344 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %343, double 0x404E000000000000)
  %345 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %339, %struct.UiNode* %344)
  %346 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %347 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %346)
  %348 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %347, double 0x4010000000000000)
  %349 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %348, double 0x402E000000000000)
  %350 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %349, double 0x4034000000000000)
  %351 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %345, %struct.UiNode* %350)
  call void @show(%struct.Ui* %335, i8* bitcast ({ i64, [38 x i8] }* @.str.29 to i8*), %struct.UiNode* %351)
  %352 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %353 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %354 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %353)
  %355 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %354, i32 200)
  %356 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %355, i32 400)
  %357 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %358 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %357)
  %359 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %358, double 0x3FF0000000000000)
  %360 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %359, double 0x4024000000000000)
  %361 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %360, double 0x404E000000000000)
  %362 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %356, %struct.UiNode* %361)
  %363 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %364 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %363)
  %365 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %364, double 0x4010000000000000)
  %366 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %365, double 0x4024000000000000)
  %367 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %366, double 0x4034000000000000)
  %368 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %362, %struct.UiNode* %367)
  call void @show(%struct.Ui* %352, i8* bitcast ({ i64, [38 x i8] }* @.str.30 to i8*), %struct.UiNode* %368)
  %369 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %370 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %371 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %370)
  %372 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %371, i32 200)
  %373 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %372, i32 400)
  %374 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %375 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %374)
  %376 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %375, double 0x3FF0000000000000)
  %377 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %376, double 0x402E000000000000)
  %378 = call %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* %377, double 0x404E000000000000)
  %379 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %373, %struct.UiNode* %378)
  %380 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %381 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %380)
  %382 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %381, double 0x4010000000000000)
  %383 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %382, double 0x4024000000000000)
  %384 = call %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* %383, double 0x4034000000000000)
  %385 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %379, %struct.UiNode* %384)
  call void @show(%struct.Ui* %369, i8* bitcast ({ i64, [37 x i8] }* @.str.31 to i8*), %struct.UiNode* %385)
  %386 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %387 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %388 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %387)
  %389 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %388, i32 200)
  %390 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %389, i32 400)
  %391 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %392 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %391)
  %393 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %392, double 0x3FF0000000000000)
  %394 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %393, double 0x402E000000000000)
  %395 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %394, double 0x404E000000000000)
  %396 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %390, %struct.UiNode* %395)
  %397 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %398 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %397)
  %399 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %398, double 0x4010000000000000)
  %400 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %399, double 0x4024000000000000)
  %401 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %400, double 0x4034000000000000)
  %402 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %396, %struct.UiNode* %401)
  call void @show(%struct.Ui* %386, i8* bitcast ({ i64, [37 x i8] }* @.str.32 to i8*), %struct.UiNode* %402)
  %403 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %404 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %405 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %404)
  %406 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %405, i32 71)
  %407 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %408 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %407)
  %409 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %408)
  %410 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %409, i32 151)
  %411 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %412 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %411)
  %413 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %412, i32 15)
  %414 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %410, %struct.UiNode* %413)
  %415 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %416 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %415)
  %417 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %416, i32 48)
  %418 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %417, double 0x4040800000000000)
  %419 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %414, %struct.UiNode* %418)
  %420 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %406, %struct.UiNode* %419)
  call void @show(%struct.Ui* %403, i8* bitcast ({ i64, [27 x i8] }* @.str.33 to i8*), %struct.UiNode* %420)
  %421 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %422 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %423 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %422)
  %424 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %423, i32 200)
  %425 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %424, i32 400)
  %426 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %425, i32 20)
  %427 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %428 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %427)
  %429 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %428, double 0x4049000000000000)
  %430 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %429, double 0x4049000000000000)
  %431 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %426, %struct.UiNode* %430)
  call void @show(%struct.Ui* %421, i8* bitcast ({ i64, [43 x i8] }* @.str.34 to i8*), %struct.UiNode* %431)
  %432 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %433 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %434 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %433)
  %435 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %434, i32 100)
  %436 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %437 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %436)
  %438 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %437, i32 50)
  %439 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %440 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %439)
  %441 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %440, double 0x4059000000000000)
  %442 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %441, i32 100)
  %443 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %438, %struct.UiNode* %442)
  %444 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %435, %struct.UiNode* %443)
  call void @show(%struct.Ui* %432, i8* bitcast ({ i64, [30 x i8] }* @.str.35 to i8*), %struct.UiNode* %444)
  %445 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %446 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %447 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %446)
  %448 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %447, i32 200)
  %449 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %448, i32 200)
  %450 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %451 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %450)
  %452 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %451, double 0x405E000000000000)
  %453 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %454 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %453)
  %455 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %452, %struct.UiNode* %454)
  %456 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %449, %struct.UiNode* %455)
  call void @show(%struct.Ui* %445, i8* bitcast ({ i64, [51 x i8] }* @.str.36 to i8*), %struct.UiNode* %456)
  %457 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %458 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %459 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %458)
  %460 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %459, i32 200)
  %461 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %460, i32 400)
  %462 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %463 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %462)
  %464 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %463, double 0x403E000000000000)
  %465 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %464, double 0x403E000000000000)
  %466 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %461, %struct.UiNode* %465)
  call void @show(%struct.Ui* %457, i8* bitcast ({ i64, [24 x i8] }* @.str.37 to i8*), %struct.UiNode* %466)
  %467 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %468 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %469 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %468)
  %470 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %471 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %470)
  %472 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %471, double 0x4049000000000000)
  %473 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %472, double 0x4049000000000000)
  %474 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %469, %struct.UiNode* %473)
  call void @show(%struct.Ui* %467, i8* bitcast ({ i64, [46 x i8] }* @.str.38 to i8*), %struct.UiNode* %474)
  %475 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %476 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %477 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %476)
  %478 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %479 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %478)
  %480 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %479, i32 100)
  %481 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %480, i32 100)
  %482 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %477, %struct.UiNode* %481)
  call void @show(%struct.Ui* %475, i8* bitcast ({ i64, [22 x i8] }* @.str.39 to i8*), %struct.UiNode* %482)
  %483 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %484 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %485 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %484)
  %486 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %485, i32 10)
  %487 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %488 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %487)
  %489 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %488, i32 10)
  %490 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %489, i32 10)
  %491 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %486, %struct.UiNode* %490)
  call void @show(%struct.Ui* %483, i8* bitcast ({ i64, [34 x i8] }* @.str.40 to i8*), %struct.UiNode* %491)
  %492 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %493 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %494 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %493)
  %495 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %494, i32 10)
  %496 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %497 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %496)
  %498 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %497, i32 10)
  %499 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %498, i32 10)
  %500 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %495, %struct.UiNode* %499)
  call void @show(%struct.Ui* %492, i8* bitcast ({ i64, [35 x i8] }* @.str.41 to i8*), %struct.UiNode* %500)
  %501 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %502 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %503 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %502)
  %504 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %505 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %504)
  %506 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %507 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %506)
  %508 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %507, i32 100)
  %509 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %508, i32 100)
  %510 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %505, %struct.UiNode* %509)
  %511 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %503, %struct.UiNode* %510)
  call void @show(%struct.Ui* %501, i8* bitcast ({ i64, [28 x i8] }* @.str.42 to i8*), %struct.UiNode* %511)
  %512 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %513 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %514 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %513)
  %515 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %514, i32 320)
  %516 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %515, i32 0)
  %517 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %518 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %517)
  %519 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %518, i32 0)
  %520 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %519, i32 100)
  %521 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %516, %struct.UiNode* %520)
  call void @show(%struct.Ui* %512, i8* bitcast ({ i64, [30 x i8] }* @.str.43 to i8*), %struct.UiNode* %521)
  %522 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %523 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %524 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %523)
  %525 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %524, i32 50)
  %526 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %527 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %526)
  %528 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %527, i32 0)
  %529 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %528, i32 100)
  %530 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %525, %struct.UiNode* %529)
  call void @show(%struct.Ui* %522, i8* bitcast ({ i64, [29 x i8] }* @.str.44 to i8*), %struct.UiNode* %530)
  %531 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %532 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %533 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %532)
  %534 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %533, i32 50)
  %535 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %536 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %535)
  %537 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %536, i32 60)
  %538 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %537, i32 300)
  %539 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %540 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %539)
  %541 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %540, i32 30)
  %542 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %541, i32 20)
  %543 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %538, %struct.UiNode* %542)
  %544 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %534, %struct.UiNode* %543)
  call void @show(%struct.Ui* %531, i8* bitcast ({ i64, [33 x i8] }* @.str.45 to i8*), %struct.UiNode* %544)
  %545 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %546 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %547 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %546)
  %548 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %547, i32 100)
  %549 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %550 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %549)
  %551 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %550, double 0x3FF0000000000000)
  %552 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %551, i32 0)
  %553 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %554 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %553)
  %555 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %554, i32 70)
  %556 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %555, i32 100)
  %557 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %552, %struct.UiNode* %556)
  %558 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %548, %struct.UiNode* %557)
  %559 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %560 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %559)
  %561 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %560, double 0x3FF0000000000000)
  %562 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %561, i32 0)
  %563 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %564 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %563)
  %565 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %564, i32 20)
  %566 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %565, i32 100)
  %567 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %562, %struct.UiNode* %566)
  %568 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %558, %struct.UiNode* %567)
  call void @show(%struct.Ui* %545, i8* bitcast ({ i64, [53 x i8] }* @.str.46 to i8*), %struct.UiNode* %568)
  %569 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %570 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %571 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %570)
  %572 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %571, i32 10)
  %573 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %574 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %573)
  %575 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %574, double 0x3FF0000000000000)
  %576 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %575, i32 0)
  %577 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %578 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %577)
  %579 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %578, i32 70)
  %580 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %579, i32 100)
  %581 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %576, %struct.UiNode* %580)
  %582 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %572, %struct.UiNode* %581)
  %583 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %584 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %583)
  %585 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %584, double 0x3FF0000000000000)
  %586 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %585, i32 0)
  %587 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %588 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %587)
  %589 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %588, i32 20)
  %590 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %589, i32 100)
  %591 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %586, %struct.UiNode* %590)
  %592 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %582, %struct.UiNode* %591)
  call void @show(%struct.Ui* %569, i8* bitcast ({ i64, [53 x i8] }* @.str.47 to i8*), %struct.UiNode* %592)
  %593 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %594 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %595 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %594)
  %596 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %597 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %596)
  %598 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %597, double 0x3FF0000000000000)
  %599 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %598, i32 0)
  %600 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %601 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %600)
  %602 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %601, i32 70)
  %603 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %602, i32 100)
  %604 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %599, %struct.UiNode* %603)
  %605 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %595, %struct.UiNode* %604)
  %606 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %607 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %606)
  %608 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %607, double 0x3FF0000000000000)
  %609 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %608, i32 0)
  %610 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %611 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %610)
  %612 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %611, i32 20)
  %613 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %612, i32 100)
  %614 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %609, %struct.UiNode* %613)
  %615 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %605, %struct.UiNode* %614)
  call void @show(%struct.Ui* %593, i8* bitcast ({ i64, [60 x i8] }* @.str.48 to i8*), %struct.UiNode* %615)
  %616 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %617 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %618 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %617)
  %619 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %618, i32 200)
  %620 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %621 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %620)
  %622 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %621, double 0x3FF0000000000000)
  %623 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %622, i32 0)
  %624 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %625 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %624)
  %626 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %625, i32 70)
  %627 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %626, i32 100)
  %628 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %623, %struct.UiNode* %627)
  %629 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %619, %struct.UiNode* %628)
  %630 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %631 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %630)
  %632 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %631, double 0x3FF0000000000000)
  %633 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %632, i32 0)
  %634 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %635 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %634)
  %636 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %635, i32 20)
  %637 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %636, i32 100)
  %638 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %633, %struct.UiNode* %637)
  %639 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %629, %struct.UiNode* %638)
  call void @show(%struct.Ui* %616, i8* bitcast ({ i64, [58 x i8] }* @.str.49 to i8*), %struct.UiNode* %639)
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
