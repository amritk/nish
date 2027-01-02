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
@.str.20 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"flex_grow_0_min_size\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"three\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"four\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"flex_grow_child\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"flex_grow_flex_basis_percent_min_max\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"flex_grow_flex_shrink_negative_margin_intrinsic_column\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"flex_grow_height_maximized\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"flex_grow_in_at_most_container\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"flex_grow_less_than_factor_one\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"flex_grow_negative_margin_intrinsic_column\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"flex_grow_padding_auto_size_column\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"flex_grow_padding_auto_size_row\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"flex_grow_root_minimized\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"flex_grow_shrink_at_most\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"flex_grow_to_min\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"flex_grow_within_constrained_max_column\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"flex_grow_within_constrained_max_row\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"flex_grow_within_constrained_max_width\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"flex_grow_within_constrained_min_column\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"flex_grow_within_constrained_min_max_column\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"flex_grow_within_constrained_min_row\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"flex_grow_within_max_width\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"flex_shrink_by_outer_margin_with_max_size\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"flex_shrink_flex_grow_child_flex_shrink_other_child\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"flex_shrink_flex_grow_row\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"flex_shrink_to_zero\00" }, align 8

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
  %316 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %315, i32 400)
  %317 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %316, i32 100)
  %318 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %317, i32 1)
  %319 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %320 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %319, i8* bitcast ({ i64, [4 x i8] }* @.str.21 to i8*))
  %321 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %320, double 0x0000000000000000)
  %322 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %321, double 0x0000000000000000)
  %323 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %318, %struct.UiNode* %322)
  %324 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %325 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %324, i8* bitcast ({ i64, [4 x i8] }* @.str.22 to i8*))
  %326 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %325, double 0x0000000000000000)
  %327 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %326, double 0x0000000000000000)
  %328 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %323, %struct.UiNode* %327)
  %329 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %330 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %329, i8* bitcast ({ i64, [6 x i8] }* @.str.23 to i8*))
  %331 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %330, double 0x0000000000000000)
  %332 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %331, double 0x0000000000000000)
  %333 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %328, %struct.UiNode* %332)
  %334 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %335 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %334, i8* bitcast ({ i64, [5 x i8] }* @.str.24 to i8*))
  %336 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %335, double 0x0000000000000000)
  %337 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %336, double 0x0000000000000000)
  %338 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %333, %struct.UiNode* %337)
  call void @show(%struct.Ui* %313, i8* bitcast ({ i64, [21 x i8] }* @.str.20 to i8*), %struct.UiNode* %338)
  %339 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %340 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %341 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %340)
  %342 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %343 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %342)
  %344 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %343, double 0x3FF0000000000000)
  %345 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %344, i32 0)
  %346 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %345, i32 100)
  %347 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %341, %struct.UiNode* %346)
  call void @show(%struct.Ui* %339, i8* bitcast ({ i64, [16 x i8] }* @.str.25 to i8*), %struct.UiNode* %347)
  %348 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %349 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %350 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %349)
  %351 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %350, i32 120)
  %352 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %353 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %352)
  %354 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %353, double 0x3FF0000000000000)
  %355 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %354, double 0x0000000000000000)
  %356 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %355, i32 0)
  %357 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %356, i32 20)
  %358 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %357, i32 60)
  %359 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %351, %struct.UiNode* %358)
  %360 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %361 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %360)
  %362 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %361, double 0x3FF0000000000000)
  %363 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %362, double 0x0000000000000000)
  %364 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %363, double 0x4049000000000000)
  %365 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %364, i32 20)
  %366 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %365, i32 20)
  %367 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %366, i32 20)
  %368 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %359, %struct.UiNode* %367)
  call void @show(%struct.Ui* %348, i8* bitcast ({ i64, [37 x i8] }* @.str.26 to i8*), %struct.UiNode* %368)
  %369 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %370 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %371 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %370)
  %372 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %371, i32 300)
  %373 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %374 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %373)
  %375 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %374, double 0x3FF0000000000000)
  %376 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %375, i32 100)
  %377 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %376, i32 100)
  %378 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %377, i32 -24)
  %379 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %372, %struct.UiNode* %378)
  call void @show(%struct.Ui* %369, i8* bitcast ({ i64, [55 x i8] }* @.str.27 to i8*), %struct.UiNode* %379)
  %380 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %381 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %382 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %381)
  %383 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %382, i32 100)
  %384 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %383, i32 500)
  %385 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %386 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %385)
  %387 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %386, double 0x3FF0000000000000)
  %388 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %387, i32 100)
  %389 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %388, i32 500)
  %390 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %391 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %390)
  %392 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %391, double 0x3FF0000000000000)
  %393 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %392, i32 200)
  %394 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %389, %struct.UiNode* %393)
  %395 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %396 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %395)
  %397 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %396, i32 100)
  %398 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %394, %struct.UiNode* %397)
  %399 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %384, %struct.UiNode* %398)
  call void @show(%struct.Ui* %380, i8* bitcast ({ i64, [27 x i8] }* @.str.28 to i8*), %struct.UiNode* %399)
  %400 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %401 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %402 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %401)
  %403 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %402)
  %404 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %403, i32 100)
  %405 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %404, i32 100)
  %406 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %407 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %406)
  %408 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %409 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %408)
  %410 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %409, double 0x3FF0000000000000)
  %411 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %410, i32 0)
  %412 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %407, %struct.UiNode* %411)
  %413 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %405, %struct.UiNode* %412)
  call void @show(%struct.Ui* %400, i8* bitcast ({ i64, [31 x i8] }* @.str.29 to i8*), %struct.UiNode* %413)
  %414 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %415 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %416 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %415)
  %417 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %416, i32 500)
  %418 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %417, i32 200)
  %419 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %420 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %419)
  %421 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %420, double 0x3FC999999999999A)
  %422 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %421, double 0x0000000000000000)
  %423 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %422, i32 40)
  %424 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %418, %struct.UiNode* %423)
  %425 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %426 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %425)
  %427 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %426, double 0x3FC999999999999A)
  %428 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %427, double 0x0000000000000000)
  %429 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %424, %struct.UiNode* %428)
  %430 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %431 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %430)
  %432 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %431, double 0x3FD999999999999A)
  %433 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %432, double 0x0000000000000000)
  %434 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %429, %struct.UiNode* %433)
  call void @show(%struct.Ui* %414, i8* bitcast ({ i64, [31 x i8] }* @.str.30 to i8*), %struct.UiNode* %434)
  %435 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %436 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %437 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %436)
  %438 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %437, i32 300)
  %439 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %440 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %439)
  %441 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %440, double 0x3FF0000000000000)
  %442 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %441, double 0x0000000000000000)
  %443 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %442, i32 100)
  %444 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %443, i32 100)
  %445 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %444, i32 -24)
  %446 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %438, %struct.UiNode* %445)
  call void @show(%struct.Ui* %435, i8* bitcast ({ i64, [43 x i8] }* @.str.31 to i8*), %struct.UiNode* %446)
  %447 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %448 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %449 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %448)
  %450 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %449, i32 100)
  %451 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %452 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %451)
  %453 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %452, double 0x3FF0000000000000)
  %454 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %453, i32 50)
  %455 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %454, i32 10)
  %456 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %450, %struct.UiNode* %455)
  %457 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %458 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %457)
  %459 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %458, i32 50)
  %460 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %459, i32 10)
  %461 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %456, %struct.UiNode* %460)
  call void @show(%struct.Ui* %447, i8* bitcast ({ i64, [35 x i8] }* @.str.32 to i8*), %struct.UiNode* %461)
  %462 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %463 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %464 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %463)
  %465 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %464, i32 100)
  %466 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %467 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %466)
  %468 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %467, double 0x3FF0000000000000)
  %469 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %468, i32 10)
  %470 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %469, i32 50)
  %471 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %465, %struct.UiNode* %470)
  %472 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %473 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %472)
  %474 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %473, i32 10)
  %475 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %474, i32 50)
  %476 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %471, %struct.UiNode* %475)
  call void @show(%struct.Ui* %462, i8* bitcast ({ i64, [32 x i8] }* @.str.33 to i8*), %struct.UiNode* %476)
  %477 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %478 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %479 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %478)
  %480 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %479, i32 100)
  %481 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %480, i32 100)
  %482 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %481, i32 500)
  %483 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %484 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %483)
  %485 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %484, double 0x3FF0000000000000)
  %486 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %485, i32 100)
  %487 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %486, i32 500)
  %488 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %489 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %488)
  %490 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %489, double 0x3FF0000000000000)
  %491 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %490, i32 200)
  %492 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %487, %struct.UiNode* %491)
  %493 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %494 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %493)
  %495 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %494, i32 100)
  %496 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %492, %struct.UiNode* %495)
  %497 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %482, %struct.UiNode* %496)
  call void @show(%struct.Ui* %477, i8* bitcast ({ i64, [25 x i8] }* @.str.34 to i8*), %struct.UiNode* %497)
  %498 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %499 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %500 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %499)
  %501 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %500, i32 100)
  %502 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %501, i32 100)
  %503 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %504 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %503)
  %505 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %506 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %505)
  %507 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %506, double 0x3FF0000000000000)
  %508 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %504, %struct.UiNode* %507)
  %509 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %502, %struct.UiNode* %508)
  call void @show(%struct.Ui* %498, i8* bitcast ({ i64, [25 x i8] }* @.str.35 to i8*), %struct.UiNode* %509)
  %510 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %511 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %512 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %511)
  %513 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %512, i32 100)
  %514 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %513, i32 100)
  %515 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %514, i32 500)
  %516 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %517 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %516)
  %518 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %517, double 0x3FF0000000000000)
  %519 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %515, %struct.UiNode* %518)
  %520 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %521 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %520)
  %522 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %521, i32 50)
  %523 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %519, %struct.UiNode* %522)
  call void @show(%struct.Ui* %510, i8* bitcast ({ i64, [17 x i8] }* @.str.36 to i8*), %struct.UiNode* %523)
  %524 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %525 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %526 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %525)
  %527 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %526, i32 100)
  %528 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %527, i32 100)
  %529 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %530 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %529)
  %531 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %530, i32 100)
  %532 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %528, %struct.UiNode* %531)
  %533 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %534 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %533)
  %535 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %534, i32 50)
  %536 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %532, %struct.UiNode* %535)
  call void @show(%struct.Ui* %524, i8* bitcast ({ i64, [40 x i8] }* @.str.37 to i8*), %struct.UiNode* %536)
  %537 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %538 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %539 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %538)
  %540 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %539, i32 200)
  %541 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %542 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %541)
  %543 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %542, i32 100)
  %544 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %543, i32 100)
  %545 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %546 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %545)
  %547 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %546, i32 100)
  %548 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %544, %struct.UiNode* %547)
  %549 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %550 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %549)
  %551 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %550, i32 50)
  %552 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %548, %struct.UiNode* %551)
  %553 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %540, %struct.UiNode* %552)
  call void @show(%struct.Ui* %537, i8* bitcast ({ i64, [37 x i8] }* @.str.38 to i8*), %struct.UiNode* %553)
  %554 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %555 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %556 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %555)
  %557 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %556, i32 200)
  %558 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %557, i32 100)
  %559 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %560 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %559)
  %561 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %560, i32 300)
  %562 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %563 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %562)
  %564 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %563, double 0x3FF0000000000000)
  %565 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %564, i32 20)
  %566 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %561, %struct.UiNode* %565)
  %567 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %558, %struct.UiNode* %566)
  call void @show(%struct.Ui* %554, i8* bitcast ({ i64, [39 x i8] }* @.str.39 to i8*), %struct.UiNode* %567)
  %568 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %569 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %570 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %569)
  %571 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %570, i32 100)
  %572 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %573 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %572)
  %574 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %573, double 0x3FF0000000000000)
  %575 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %571, %struct.UiNode* %574)
  %576 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %577 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %576)
  %578 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %577, i32 50)
  %579 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %575, %struct.UiNode* %578)
  call void @show(%struct.Ui* %568, i8* bitcast ({ i64, [40 x i8] }* @.str.40 to i8*), %struct.UiNode* %579)
  %580 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %581 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %582 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %581)
  %583 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %582, i32 100)
  %584 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %583, i32 200)
  %585 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %586 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %585)
  %587 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %586, double 0x3FF0000000000000)
  %588 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %584, %struct.UiNode* %587)
  %589 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %590 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %589)
  %591 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %590, i32 50)
  %592 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %588, %struct.UiNode* %591)
  call void @show(%struct.Ui* %580, i8* bitcast ({ i64, [44 x i8] }* @.str.41 to i8*), %struct.UiNode* %592)
  %593 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %594 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %595 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %594)
  %596 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %595, i32 100)
  %597 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %596, i32 100)
  %598 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %599 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %598)
  %600 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %599, double 0x3FF0000000000000)
  %601 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %597, %struct.UiNode* %600)
  %602 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %603 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %602)
  %604 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %603, i32 50)
  %605 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %601, %struct.UiNode* %604)
  call void @show(%struct.Ui* %593, i8* bitcast ({ i64, [37 x i8] }* @.str.42 to i8*), %struct.UiNode* %605)
  %606 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %607 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %608 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %607)
  %609 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %608, i32 200)
  %610 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %609, i32 100)
  %611 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %612 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %611)
  %613 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %612, i32 100)
  %614 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %615 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %614)
  %616 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %615, double 0x3FF0000000000000)
  %617 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %616, i32 20)
  %618 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %613, %struct.UiNode* %617)
  %619 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %610, %struct.UiNode* %618)
  call void @show(%struct.Ui* %606, i8* bitcast ({ i64, [27 x i8] }* @.str.43 to i8*), %struct.UiNode* %619)
  %620 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %621 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %622 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %621)
  %623 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %622, i32 100)
  %624 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %623, i32 80)
  %625 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %626 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %625)
  %627 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %626, i32 20)
  %628 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %627, i32 20)
  %629 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %628, i32 100)
  %630 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %624, %struct.UiNode* %629)
  call void @show(%struct.Ui* %620, i8* bitcast ({ i64, [42 x i8] }* @.str.44 to i8*), %struct.UiNode* %630)
  %631 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %632 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %633 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %632)
  %634 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %633, i32 500)
  %635 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %634, i32 500)
  %636 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %637 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %636)
  %638 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %637, i32 500)
  %639 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %638, i32 100)
  %640 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %635, %struct.UiNode* %639)
  %641 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %642 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %641)
  %643 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %642, double 0x3FF0000000000000)
  %644 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %643, i32 500)
  %645 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %644, i32 100)
  %646 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %640, %struct.UiNode* %645)
  call void @show(%struct.Ui* %631, i8* bitcast ({ i64, [52 x i8] }* @.str.45 to i8*), %struct.UiNode* %646)
  %647 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %648 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %649 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %648)
  %650 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %649, i32 500)
  %651 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %650, i32 500)
  %652 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %653 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %652)
  %654 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %653, i32 500)
  %655 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %654, i32 100)
  %656 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %651, %struct.UiNode* %655)
  %657 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %658 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %657)
  %659 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %658, i32 500)
  %660 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %659, i32 100)
  %661 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %656, %struct.UiNode* %660)
  call void @show(%struct.Ui* %647, i8* bitcast ({ i64, [26 x i8] }* @.str.46 to i8*), %struct.UiNode* %661)
  %662 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %663 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %664 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %663)
  %665 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %664, i32 75)
  %666 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %667 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %666)
  %668 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %667, double 0x0000000000000000)
  %669 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %668, i32 50)
  %670 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %669, i32 50)
  %671 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %665, %struct.UiNode* %670)
  %672 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %673 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %672)
  %674 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %673, i32 50)
  %675 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %674, i32 50)
  %676 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %671, %struct.UiNode* %675)
  %677 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %678 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %677)
  %679 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %678, double 0x0000000000000000)
  %680 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %679, i32 50)
  %681 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %680, i32 50)
  %682 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %676, %struct.UiNode* %681)
  call void @show(%struct.Ui* %662, i8* bitcast ({ i64, [20 x i8] }* @.str.47 to i8*), %struct.UiNode* %682)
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
