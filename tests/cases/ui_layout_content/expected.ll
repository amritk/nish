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

@.str.0 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"align_content_center_single_line\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"align_content_center_single_line_negative_space\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"align_content_center_single_line_negative_space_gap\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"align_content_center_wrapped\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"align_content_center_wrapped_negative_space\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"align_content_center_wrapped_negative_space_gap\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"align_content_end\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"align_content_end_single_line_negative_space\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"align_content_end_single_line_negative_space_gap\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"align_content_end_wrapped_negative_space\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"align_content_end_wrapped_negative_space_gap\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"align_content_flex_end\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"align_content_flex_start\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"align_content_flex_start_with_flex\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"align_content_flex_start_without_height_on_children\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"align_content_not_stretch_with_align_items_stretch\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"align_content_space_around_single_line\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"align_content_space_around_single_line_negative_space\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"align_content_space_around_single_line_negative_space_gap\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"align_content_space_around_wrapped\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"align_content_space_around_wrapped_negative_space\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"align_content_space_around_wrapped_negative_space_gap\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_content_space_around_wrapped_single\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"align_content_space_between_single_line\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"align_content_space_between_single_line_negative_space\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"align_content_space_between_single_line_negative_space_gap\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"align_content_space_between_wrapped\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"align_content_space_between_wrapped_negative_space\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"align_content_space_between_wrapped_negative_space_gap\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"align_content_space_between_wrapped_single\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"align_content_space_evenly_single_line\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"align_content_space_evenly_single_line_negative_space\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"align_content_space_evenly_single_line_negative_space_gap\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"align_content_space_evenly_wrapped\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"align_content_space_evenly_wrapped_negative_space\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"align_content_space_evenly_wrapped_negative_space_gap\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_content_space_evenly_wrapped_single\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"align_content_spacearound\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"align_content_spacebetween\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"align_content_start\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"align_content_start_single_line_negative_space\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"align_content_start_single_line_negative_space_gap\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"align_content_start_wrapped_negative_space\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"align_content_stretch\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"align_content_stretch_column\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"align_content_stretch_is_not_overriding_align_items\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"align_content_stretch_row\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"align_content_stretch_row_with_children\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"align_content_stretch_row_with_fixed_height\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"align_content_stretch_row_with_flex\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"align_content_stretch_row_with_flex_no_shrink\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"align_content_stretch_row_with_margin\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_content_stretch_row_with_max_height\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_content_stretch_row_with_min_height\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"align_content_stretch_row_with_padding\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_content_stretch_row_with_single_row\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"align_content_stretch_row_wrap\00" }, align 8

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
  %4 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %3)
  %5 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %4, i32 120)
  %6 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %5, i32 100)
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %8, i32 50)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %9, i32 10)
  %11 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %6, %struct.UiNode* %10)
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %12)
  %14 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %13, i32 50)
  %15 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %14, i32 10)
  %16 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %15)
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %17)
  %19 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %18, i32 50)
  %20 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %19, i32 10)
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %20)
  %22 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %23 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %22)
  %24 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %23, i32 50)
  %25 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %24, i32 10)
  %26 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %21, %struct.UiNode* %25)
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %27)
  %29 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %28, i32 50)
  %30 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %29, i32 10)
  %31 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %26, %struct.UiNode* %30)
  %32 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %33 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %32)
  %34 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %33, i32 50)
  %35 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %34, i32 10)
  %36 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %31, %struct.UiNode* %35)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [33 x i8] }* @.str.0 to i8*), %struct.UiNode* %36)
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %38)
  %40 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %39, i32 320)
  %41 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %40, i32 320)
  %42 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %41, i32 60)
  %43 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %44 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %43)
  %45 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %44)
  %46 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %45)
  %47 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %46, i32 10)
  %48 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %49 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %48)
  %50 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %49, double 0x0000000000000000)
  %51 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %50, double 0x4054000000000000)
  %52 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %51, i32 60)
  %53 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %47, %struct.UiNode* %52)
  %54 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %42, %struct.UiNode* %53)
  call void @show(%struct.Ui* %37, i8* bitcast ({ i64, [48 x i8] }* @.str.1 to i8*), %struct.UiNode* %54)
  %55 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %56 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %57 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %56)
  %58 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %57, i32 320)
  %59 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %58, i32 320)
  %60 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %59, i32 60)
  %61 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %62 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %61)
  %63 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %62)
  %64 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %63)
  %65 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %64, i32 10)
  %66 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %65, i32 10)
  %67 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %68 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %67)
  %69 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %68, double 0x0000000000000000)
  %70 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %69, double 0x4054000000000000)
  %71 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %70, i32 60)
  %72 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %66, %struct.UiNode* %71)
  %73 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %60, %struct.UiNode* %72)
  call void @show(%struct.Ui* %55, i8* bitcast ({ i64, [52 x i8] }* @.str.2 to i8*), %struct.UiNode* %73)
  %74 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %75 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %76 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %75)
  %77 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %76)
  %78 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %77)
  %79 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %78, i32 120)
  %80 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %79, i32 100)
  %81 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %82 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %81)
  %83 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %82, i32 50)
  %84 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %83, i32 10)
  %85 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %80, %struct.UiNode* %84)
  %86 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %87 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %86)
  %88 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %87, i32 50)
  %89 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %88, i32 10)
  %90 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %85, %struct.UiNode* %89)
  %91 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %92 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %91)
  %93 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %92, i32 50)
  %94 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %93, i32 10)
  %95 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %90, %struct.UiNode* %94)
  %96 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %97 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %96)
  %98 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %97, i32 50)
  %99 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %98, i32 10)
  %100 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %95, %struct.UiNode* %99)
  %101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %102 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %101)
  %103 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %102, i32 50)
  %104 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %103, i32 10)
  %105 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %100, %struct.UiNode* %104)
  %106 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %107 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %106)
  %108 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %107, i32 50)
  %109 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %108, i32 10)
  %110 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %105, %struct.UiNode* %109)
  call void @show(%struct.Ui* %74, i8* bitcast ({ i64, [29 x i8] }* @.str.3 to i8*), %struct.UiNode* %110)
  %111 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %112 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %113 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %112)
  %114 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %113, i32 320)
  %115 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %114, i32 320)
  %116 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %115, i32 60)
  %117 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %118 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %117)
  %119 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %118)
  %120 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %119)
  %121 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %120)
  %122 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %121, i32 10)
  %123 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %124 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %123)
  %125 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %124, double 0x0000000000000000)
  %126 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %125, double 0x4054000000000000)
  %127 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %126, i32 20)
  %128 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %122, %struct.UiNode* %127)
  %129 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %130 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %129)
  %131 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %130, double 0x0000000000000000)
  %132 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %131, double 0x4054000000000000)
  %133 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %132, i32 20)
  %134 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %128, %struct.UiNode* %133)
  %135 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %136 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %135)
  %137 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %136, double 0x0000000000000000)
  %138 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %137, double 0x4054000000000000)
  %139 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %138, i32 20)
  %140 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %134, %struct.UiNode* %139)
  %141 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %116, %struct.UiNode* %140)
  call void @show(%struct.Ui* %111, i8* bitcast ({ i64, [44 x i8] }* @.str.4 to i8*), %struct.UiNode* %141)
  %142 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %143 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %144 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %143)
  %145 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %144, i32 320)
  %146 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %145, i32 320)
  %147 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %146, i32 60)
  %148 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %149 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %148)
  %150 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %149)
  %151 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %150)
  %152 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %151)
  %153 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %152, i32 10)
  %154 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %153, i32 10)
  %155 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %156 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %155)
  %157 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %156, double 0x0000000000000000)
  %158 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %157, double 0x4054000000000000)
  %159 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %158, i32 20)
  %160 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %154, %struct.UiNode* %159)
  %161 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %162 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %161)
  %163 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %162, double 0x0000000000000000)
  %164 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %163, double 0x4054000000000000)
  %165 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %164, i32 20)
  %166 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %160, %struct.UiNode* %165)
  %167 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %168 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %167)
  %169 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %168, double 0x0000000000000000)
  %170 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %169, double 0x4054000000000000)
  %171 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %170, i32 20)
  %172 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %166, %struct.UiNode* %171)
  %173 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %147, %struct.UiNode* %172)
  call void @show(%struct.Ui* %142, i8* bitcast ({ i64, [48 x i8] }* @.str.5 to i8*), %struct.UiNode* %173)
  %174 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %175 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %176 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %175)
  %177 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %176)
  %178 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %177)
  %179 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %178, i32 100)
  %180 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %179, i32 100)
  %181 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %182 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %181)
  %183 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %182, i32 50)
  %184 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %183, i32 10)
  %185 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %180, %struct.UiNode* %184)
  %186 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %187 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %186)
  %188 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %187, i32 50)
  %189 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %188, i32 10)
  %190 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %185, %struct.UiNode* %189)
  %191 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %192 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %191)
  %193 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %192, i32 50)
  %194 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %193, i32 10)
  %195 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %190, %struct.UiNode* %194)
  %196 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %197 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %196)
  %198 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %197, i32 50)
  %199 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %198, i32 10)
  %200 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %195, %struct.UiNode* %199)
  %201 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %202 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %201)
  %203 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %202, i32 50)
  %204 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %203, i32 10)
  %205 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %200, %struct.UiNode* %204)
  call void @show(%struct.Ui* %174, i8* bitcast ({ i64, [18 x i8] }* @.str.6 to i8*), %struct.UiNode* %205)
  %206 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %207 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %208 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %207)
  %209 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %208, i32 320)
  %210 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %209, i32 320)
  %211 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %210, i32 60)
  %212 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %213 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %212)
  %214 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %213)
  %215 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %214)
  %216 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %215, i32 10)
  %217 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %218 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %217)
  %219 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %218, double 0x0000000000000000)
  %220 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %219, double 0x4054000000000000)
  %221 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %220, i32 60)
  %222 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %216, %struct.UiNode* %221)
  %223 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %211, %struct.UiNode* %222)
  call void @show(%struct.Ui* %206, i8* bitcast ({ i64, [45 x i8] }* @.str.7 to i8*), %struct.UiNode* %223)
  %224 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %225 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %226 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %225)
  %227 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %226, i32 320)
  %228 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %227, i32 320)
  %229 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %228, i32 60)
  %230 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %231 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %230)
  %232 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %231)
  %233 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %232)
  %234 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %233, i32 10)
  %235 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %234, i32 10)
  %236 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %237 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %236)
  %238 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %237, double 0x0000000000000000)
  %239 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %238, double 0x4054000000000000)
  %240 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %239, i32 60)
  %241 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %235, %struct.UiNode* %240)
  %242 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %229, %struct.UiNode* %241)
  call void @show(%struct.Ui* %224, i8* bitcast ({ i64, [49 x i8] }* @.str.8 to i8*), %struct.UiNode* %242)
  %243 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %244 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %245 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %244)
  %246 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %245, i32 320)
  %247 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %246, i32 320)
  %248 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %247, i32 60)
  %249 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %250 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %249)
  %251 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %250)
  %252 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %251)
  %253 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %252)
  %254 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %253, i32 10)
  %255 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %256 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %255)
  %257 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %256, double 0x0000000000000000)
  %258 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %257, double 0x4054000000000000)
  %259 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %258, i32 20)
  %260 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %254, %struct.UiNode* %259)
  %261 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %262 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %261)
  %263 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %262, double 0x0000000000000000)
  %264 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %263, double 0x4054000000000000)
  %265 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %264, i32 20)
  %266 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %260, %struct.UiNode* %265)
  %267 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %268 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %267)
  %269 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %268, double 0x0000000000000000)
  %270 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %269, double 0x4054000000000000)
  %271 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %270, i32 20)
  %272 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %266, %struct.UiNode* %271)
  %273 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %248, %struct.UiNode* %272)
  call void @show(%struct.Ui* %243, i8* bitcast ({ i64, [41 x i8] }* @.str.9 to i8*), %struct.UiNode* %273)
  %274 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %275 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %276 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %275)
  %277 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %276, i32 320)
  %278 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %277, i32 320)
  %279 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %278, i32 60)
  %280 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %281 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %280)
  %282 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %281)
  %283 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %282)
  %284 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %283)
  %285 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %284, i32 10)
  %286 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %285, i32 10)
  %287 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %288 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %287)
  %289 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %288, double 0x0000000000000000)
  %290 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %289, double 0x4054000000000000)
  %291 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %290, i32 20)
  %292 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %286, %struct.UiNode* %291)
  %293 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %294 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %293)
  %295 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %294, double 0x0000000000000000)
  %296 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %295, double 0x4054000000000000)
  %297 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %296, i32 20)
  %298 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %292, %struct.UiNode* %297)
  %299 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %300 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %299)
  %301 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %300, double 0x0000000000000000)
  %302 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %301, double 0x4054000000000000)
  %303 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %302, i32 20)
  %304 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %298, %struct.UiNode* %303)
  %305 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %279, %struct.UiNode* %304)
  call void @show(%struct.Ui* %274, i8* bitcast ({ i64, [45 x i8] }* @.str.10 to i8*), %struct.UiNode* %305)
  %306 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %307 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %308 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %307)
  %309 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %308)
  %310 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %309)
  %311 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %310, i32 100)
  %312 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %311, i32 100)
  %313 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %314 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %313)
  %315 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %314, i32 50)
  %316 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %315, i32 10)
  %317 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %312, %struct.UiNode* %316)
  %318 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %319 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %318)
  %320 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %319, i32 50)
  %321 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %320, i32 10)
  %322 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %317, %struct.UiNode* %321)
  %323 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %324 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %323)
  %325 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %324, i32 50)
  %326 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %325, i32 10)
  %327 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %322, %struct.UiNode* %326)
  %328 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %329 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %328)
  %330 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %329, i32 50)
  %331 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %330, i32 10)
  %332 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %327, %struct.UiNode* %331)
  %333 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %334 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %333)
  %335 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %334, i32 50)
  %336 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %335, i32 10)
  %337 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %332, %struct.UiNode* %336)
  call void @show(%struct.Ui* %306, i8* bitcast ({ i64, [23 x i8] }* @.str.11 to i8*), %struct.UiNode* %337)
  %338 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %339 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %340 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %339)
  %341 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %340)
  %342 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %341)
  %343 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %342, i32 130)
  %344 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %343, i32 100)
  %345 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %346 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %345)
  %347 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %346, i32 50)
  %348 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %347, i32 10)
  %349 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %344, %struct.UiNode* %348)
  %350 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %351 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %350)
  %352 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %351, i32 50)
  %353 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %352, i32 10)
  %354 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %349, %struct.UiNode* %353)
  %355 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %356 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %355)
  %357 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %356, i32 50)
  %358 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %357, i32 10)
  %359 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %354, %struct.UiNode* %358)
  %360 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %361 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %360)
  %362 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %361, i32 50)
  %363 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %362, i32 10)
  %364 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %359, %struct.UiNode* %363)
  %365 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %366 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %365)
  %367 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %366, i32 50)
  %368 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %367, i32 10)
  %369 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %364, %struct.UiNode* %368)
  call void @show(%struct.Ui* %338, i8* bitcast ({ i64, [25 x i8] }* @.str.12 to i8*), %struct.UiNode* %369)
  %370 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %371 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %372 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %371)
  %373 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %372)
  %374 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %373)
  %375 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %374, i32 100)
  %376 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %375, i32 120)
  %377 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %378 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %377)
  %379 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %378, double 0x3FF0000000000000)
  %380 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %379, double 0x0000000000000000)
  %381 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %380, double 0x0000000000000000)
  %382 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %381, i32 50)
  %383 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %376, %struct.UiNode* %382)
  %384 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %385 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %384)
  %386 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %385, double 0x3FF0000000000000)
  %387 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %386, double 0x0000000000000000)
  %388 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %387, double 0x0000000000000000)
  %389 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %388, i32 50)
  %390 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %389, i32 10)
  %391 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %383, %struct.UiNode* %390)
  %392 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %393 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %392)
  %394 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %393, i32 50)
  %395 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %391, %struct.UiNode* %394)
  %396 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %397 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %396)
  %398 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %397, double 0x3FF0000000000000)
  %399 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %398, double 0x0000000000000000)
  %400 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %399, i32 50)
  %401 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %395, %struct.UiNode* %400)
  %402 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %403 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %402)
  %404 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %403, i32 50)
  %405 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %401, %struct.UiNode* %404)
  call void @show(%struct.Ui* %370, i8* bitcast ({ i64, [35 x i8] }* @.str.13 to i8*), %struct.UiNode* %405)
  %406 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %407 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %408 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %407)
  %409 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %408)
  %410 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %409)
  %411 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %410, i32 100)
  %412 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %411, i32 100)
  %413 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %414 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %413)
  %415 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %414, i32 50)
  %416 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %412, %struct.UiNode* %415)
  %417 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %418 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %417)
  %419 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %418, i32 50)
  %420 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %419, i32 10)
  %421 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %416, %struct.UiNode* %420)
  %422 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %423 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %422)
  %424 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %423, i32 50)
  %425 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %421, %struct.UiNode* %424)
  %426 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %427 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %426)
  %428 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %427, i32 50)
  %429 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %428, i32 10)
  %430 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %425, %struct.UiNode* %429)
  %431 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %432 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %431)
  %433 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %432, i32 50)
  %434 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %430, %struct.UiNode* %433)
  call void @show(%struct.Ui* %406, i8* bitcast ({ i64, [52 x i8] }* @.str.14 to i8*), %struct.UiNode* %434)
  %435 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %436 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %437 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %436)
  %438 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %437)
  %439 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %438)
  %440 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %439, i32 328)
  %441 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %440, i32 52)
  %442 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %443 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %442)
  %444 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %445 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %444)
  %446 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %445, i32 272)
  %447 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %446, i32 44)
  %448 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %443, %struct.UiNode* %447)
  %449 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %441, %struct.UiNode* %448)
  %450 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %451 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %450)
  %452 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %453 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %452)
  %454 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %453, i32 56)
  %455 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %454, i32 44)
  %456 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %451, %struct.UiNode* %455)
  %457 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %449, %struct.UiNode* %456)
  call void @show(%struct.Ui* %435, i8* bitcast ({ i64, [51 x i8] }* @.str.15 to i8*), %struct.UiNode* %457)
  %458 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %459 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %460 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %459)
  %461 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %460)
  %462 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %461, i32 100)
  %463 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %462, i32 100)
  %464 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %465 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %464)
  %466 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %465, i32 50)
  %467 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %466, i32 10)
  %468 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %463, %struct.UiNode* %467)
  %469 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %470 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %469)
  %471 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %470, i32 50)
  %472 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %471, i32 10)
  %473 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %468, %struct.UiNode* %472)
  %474 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %475 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %474)
  %476 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %475, i32 50)
  %477 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %476, i32 10)
  %478 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %473, %struct.UiNode* %477)
  %479 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %480 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %479)
  %481 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %480, i32 50)
  %482 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %481, i32 10)
  %483 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %478, %struct.UiNode* %482)
  %484 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %485 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %484)
  %486 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %485, i32 50)
  %487 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %486, i32 10)
  %488 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %483, %struct.UiNode* %487)
  %489 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %490 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %489)
  %491 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %490, i32 50)
  %492 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %491, i32 10)
  %493 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %488, %struct.UiNode* %492)
  call void @show(%struct.Ui* %458, i8* bitcast ({ i64, [39 x i8] }* @.str.16 to i8*), %struct.UiNode* %493)
  %494 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %495 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %496 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %495)
  %497 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %496, i32 320)
  %498 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %497, i32 320)
  %499 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %498, i32 60)
  %500 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %501 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %500)
  %502 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %501)
  %503 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %502)
  %504 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %503, i32 10)
  %505 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %506 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %505)
  %507 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %506, double 0x0000000000000000)
  %508 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %507, double 0x4054000000000000)
  %509 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %508, i32 60)
  %510 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %504, %struct.UiNode* %509)
  %511 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %499, %struct.UiNode* %510)
  call void @show(%struct.Ui* %494, i8* bitcast ({ i64, [54 x i8] }* @.str.17 to i8*), %struct.UiNode* %511)
  %512 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %513 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %514 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %513)
  %515 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %514, i32 320)
  %516 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %515, i32 320)
  %517 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %516, i32 60)
  %518 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %519 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %518)
  %520 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %519)
  %521 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %520)
  %522 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %521, i32 10)
  %523 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %522, i32 10)
  %524 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %525 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %524)
  %526 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %525, double 0x0000000000000000)
  %527 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %526, double 0x4054000000000000)
  %528 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %527, i32 60)
  %529 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %523, %struct.UiNode* %528)
  %530 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %517, %struct.UiNode* %529)
  call void @show(%struct.Ui* %512, i8* bitcast ({ i64, [58 x i8] }* @.str.18 to i8*), %struct.UiNode* %530)
  %531 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %532 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %533 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %532)
  %534 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %533)
  %535 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %534)
  %536 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %535, i32 100)
  %537 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %536, i32 100)
  %538 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %539 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %538)
  %540 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %539, i32 50)
  %541 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %540, i32 10)
  %542 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %537, %struct.UiNode* %541)
  %543 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %544 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %543)
  %545 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %544, i32 50)
  %546 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %545, i32 10)
  %547 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %542, %struct.UiNode* %546)
  %548 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %549 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %548)
  %550 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %549, i32 50)
  %551 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %550, i32 10)
  %552 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %547, %struct.UiNode* %551)
  %553 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %554 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %553)
  %555 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %554, i32 50)
  %556 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %555, i32 10)
  %557 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %552, %struct.UiNode* %556)
  %558 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %559 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %558)
  %560 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %559, i32 50)
  %561 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %560, i32 10)
  %562 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %557, %struct.UiNode* %561)
  %563 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %564 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %563)
  %565 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %564, i32 50)
  %566 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %565, i32 10)
  %567 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %562, %struct.UiNode* %566)
  call void @show(%struct.Ui* %531, i8* bitcast ({ i64, [35 x i8] }* @.str.19 to i8*), %struct.UiNode* %567)
  %568 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %569 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %570 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %569)
  %571 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %570, i32 320)
  %572 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %571, i32 320)
  %573 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %572, i32 60)
  %574 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %575 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %574)
  %576 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %575)
  %577 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %576)
  %578 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %577)
  %579 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %578, i32 10)
  %580 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %581 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %580)
  %582 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %581, double 0x0000000000000000)
  %583 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %582, double 0x4054000000000000)
  %584 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %583, i32 20)
  %585 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %579, %struct.UiNode* %584)
  %586 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %587 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %586)
  %588 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %587, double 0x0000000000000000)
  %589 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %588, double 0x4054000000000000)
  %590 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %589, i32 20)
  %591 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %585, %struct.UiNode* %590)
  %592 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %593 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %592)
  %594 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %593, double 0x0000000000000000)
  %595 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %594, double 0x4054000000000000)
  %596 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %595, i32 20)
  %597 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %591, %struct.UiNode* %596)
  %598 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %573, %struct.UiNode* %597)
  call void @show(%struct.Ui* %568, i8* bitcast ({ i64, [50 x i8] }* @.str.20 to i8*), %struct.UiNode* %598)
  %599 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %600 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %601 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %600)
  %602 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %601, i32 320)
  %603 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %602, i32 320)
  %604 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %603, i32 60)
  %605 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %606 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %605)
  %607 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %606)
  %608 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %607)
  %609 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %608)
  %610 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %609, i32 10)
  %611 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %610, i32 10)
  %612 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %613 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %612)
  %614 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %613, double 0x0000000000000000)
  %615 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %614, double 0x4054000000000000)
  %616 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %615, i32 20)
  %617 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %611, %struct.UiNode* %616)
  %618 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %619 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %618)
  %620 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %619, double 0x0000000000000000)
  %621 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %620, double 0x4054000000000000)
  %622 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %621, i32 20)
  %623 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %617, %struct.UiNode* %622)
  %624 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %625 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %624)
  %626 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %625, double 0x0000000000000000)
  %627 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %626, double 0x4054000000000000)
  %628 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %627, i32 20)
  %629 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %623, %struct.UiNode* %628)
  %630 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %604, %struct.UiNode* %629)
  call void @show(%struct.Ui* %599, i8* bitcast ({ i64, [54 x i8] }* @.str.21 to i8*), %struct.UiNode* %630)
  %631 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %632 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %633 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %632)
  %634 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %633)
  %635 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %634)
  %636 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %635, i32 100)
  %637 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %636, i32 100)
  %638 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %639 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %638)
  %640 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %639, i32 50)
  %641 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %640, i32 10)
  %642 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %637, %struct.UiNode* %641)
  call void @show(%struct.Ui* %631, i8* bitcast ({ i64, [42 x i8] }* @.str.22 to i8*), %struct.UiNode* %642)
  %643 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %644 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %645 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %644)
  %646 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %645)
  %647 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %646, i32 100)
  %648 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %647, i32 100)
  %649 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %650 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %649)
  %651 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %650, i32 10)
  %652 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %651, i32 10)
  %653 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %648, %struct.UiNode* %652)
  %654 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %655 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %654)
  %656 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %655, i32 10)
  %657 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %656, i32 10)
  %658 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %653, %struct.UiNode* %657)
  %659 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %660 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %659)
  %661 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %660, i32 10)
  %662 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %661, i32 10)
  %663 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %658, %struct.UiNode* %662)
  %664 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %665 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %664)
  %666 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %665, i32 10)
  %667 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %666, i32 10)
  %668 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %663, %struct.UiNode* %667)
  %669 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %670 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %669)
  %671 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %670, i32 10)
  %672 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %671, i32 10)
  %673 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %668, %struct.UiNode* %672)
  %674 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %675 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %674)
  %676 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %675, i32 10)
  %677 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %676, i32 10)
  %678 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %673, %struct.UiNode* %677)
  call void @show(%struct.Ui* %643, i8* bitcast ({ i64, [40 x i8] }* @.str.23 to i8*), %struct.UiNode* %678)
  %679 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %680 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %681 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %680)
  %682 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %681, i32 320)
  %683 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %682, i32 320)
  %684 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %683, i32 60)
  %685 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %686 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %685)
  %687 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %686)
  %688 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %687)
  %689 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %688, i32 10)
  %690 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %691 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %690)
  %692 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %691, double 0x0000000000000000)
  %693 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %692, double 0x4054000000000000)
  %694 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %693, i32 60)
  %695 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %689, %struct.UiNode* %694)
  %696 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %684, %struct.UiNode* %695)
  call void @show(%struct.Ui* %679, i8* bitcast ({ i64, [55 x i8] }* @.str.24 to i8*), %struct.UiNode* %696)
  %697 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %698 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %699 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %698)
  %700 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %699, i32 320)
  %701 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %700, i32 320)
  %702 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %701, i32 60)
  %703 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %704 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %703)
  %705 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %704)
  %706 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %705)
  %707 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %706, i32 10)
  %708 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %707, i32 10)
  %709 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %710 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %709)
  %711 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %710, double 0x0000000000000000)
  %712 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %711, double 0x4054000000000000)
  %713 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %712, i32 60)
  %714 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %708, %struct.UiNode* %713)
  %715 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %702, %struct.UiNode* %714)
  call void @show(%struct.Ui* %697, i8* bitcast ({ i64, [59 x i8] }* @.str.25 to i8*), %struct.UiNode* %715)
  %716 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %717 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %718 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %717)
  %719 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %718)
  %720 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %719)
  %721 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %720, i32 100)
  %722 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %721, i32 100)
  %723 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %724 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %723)
  %725 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %724, i32 50)
  %726 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %725, i32 10)
  %727 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %722, %struct.UiNode* %726)
  %728 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %729 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %728)
  %730 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %729, i32 50)
  %731 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %730, i32 10)
  %732 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %727, %struct.UiNode* %731)
  %733 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %734 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %733)
  %735 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %734, i32 50)
  %736 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %735, i32 10)
  %737 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %732, %struct.UiNode* %736)
  %738 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %739 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %738)
  %740 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %739, i32 50)
  %741 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %740, i32 10)
  %742 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %737, %struct.UiNode* %741)
  %743 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %744 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %743)
  %745 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %744, i32 50)
  %746 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %745, i32 10)
  %747 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %742, %struct.UiNode* %746)
  %748 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %749 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %748)
  %750 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %749, i32 50)
  %751 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %750, i32 10)
  %752 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %747, %struct.UiNode* %751)
  call void @show(%struct.Ui* %716, i8* bitcast ({ i64, [36 x i8] }* @.str.26 to i8*), %struct.UiNode* %752)
  %753 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %754 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %755 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %754)
  %756 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %755, i32 320)
  %757 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %756, i32 320)
  %758 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %757, i32 60)
  %759 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %760 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %759)
  %761 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %760)
  %762 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %761)
  %763 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %762)
  %764 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %763, i32 10)
  %765 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %766 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %765)
  %767 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %766, double 0x0000000000000000)
  %768 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %767, double 0x4054000000000000)
  %769 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %768, i32 20)
  %770 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %764, %struct.UiNode* %769)
  %771 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %772 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %771)
  %773 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %772, double 0x0000000000000000)
  %774 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %773, double 0x4054000000000000)
  %775 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %774, i32 20)
  %776 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %770, %struct.UiNode* %775)
  %777 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %778 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %777)
  %779 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %778, double 0x0000000000000000)
  %780 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %779, double 0x4054000000000000)
  %781 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %780, i32 20)
  %782 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %776, %struct.UiNode* %781)
  %783 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %758, %struct.UiNode* %782)
  call void @show(%struct.Ui* %753, i8* bitcast ({ i64, [51 x i8] }* @.str.27 to i8*), %struct.UiNode* %783)
  %784 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %785 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %786 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %785)
  %787 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %786, i32 320)
  %788 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %787, i32 320)
  %789 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %788, i32 60)
  %790 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %791 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %790)
  %792 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %791)
  %793 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %792)
  %794 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %793)
  %795 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %794, i32 10)
  %796 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %795, i32 10)
  %797 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %798 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %797)
  %799 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %798, double 0x0000000000000000)
  %800 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %799, double 0x4054000000000000)
  %801 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %800, i32 20)
  %802 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %796, %struct.UiNode* %801)
  %803 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %804 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %803)
  %805 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %804, double 0x0000000000000000)
  %806 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %805, double 0x4054000000000000)
  %807 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %806, i32 20)
  %808 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %802, %struct.UiNode* %807)
  %809 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %810 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %809)
  %811 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %810, double 0x0000000000000000)
  %812 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %811, double 0x4054000000000000)
  %813 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %812, i32 20)
  %814 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %808, %struct.UiNode* %813)
  %815 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %789, %struct.UiNode* %814)
  call void @show(%struct.Ui* %784, i8* bitcast ({ i64, [55 x i8] }* @.str.28 to i8*), %struct.UiNode* %815)
  %816 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %817 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %818 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %817)
  %819 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %818)
  %820 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %819)
  %821 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %820, i32 100)
  %822 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %821, i32 100)
  %823 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %824 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %823)
  %825 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %824, i32 50)
  %826 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %825, i32 10)
  %827 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %822, %struct.UiNode* %826)
  call void @show(%struct.Ui* %816, i8* bitcast ({ i64, [43 x i8] }* @.str.29 to i8*), %struct.UiNode* %827)
  %828 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %829 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %830 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %829)
  %831 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %830)
  %832 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %831, i32 100)
  %833 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %832, i32 100)
  %834 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %835 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %834)
  %836 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %835, i32 10)
  %837 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %836, i32 10)
  %838 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %833, %struct.UiNode* %837)
  %839 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %840 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %839)
  %841 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %840, i32 10)
  %842 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %841, i32 10)
  %843 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %838, %struct.UiNode* %842)
  %844 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %845 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %844)
  %846 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %845, i32 10)
  %847 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %846, i32 10)
  %848 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %843, %struct.UiNode* %847)
  %849 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %850 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %849)
  %851 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %850, i32 10)
  %852 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %851, i32 10)
  %853 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %848, %struct.UiNode* %852)
  %854 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %855 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %854)
  %856 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %855, i32 10)
  %857 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %856, i32 10)
  %858 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %853, %struct.UiNode* %857)
  %859 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %860 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %859)
  %861 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %860, i32 10)
  %862 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %861, i32 10)
  %863 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %858, %struct.UiNode* %862)
  call void @show(%struct.Ui* %828, i8* bitcast ({ i64, [39 x i8] }* @.str.30 to i8*), %struct.UiNode* %863)
  %864 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %865 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %866 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %865)
  %867 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %866, i32 320)
  %868 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %867, i32 320)
  %869 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %868, i32 60)
  %870 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %871 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %870)
  %872 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %871)
  %873 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %872)
  %874 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %873, i32 10)
  %875 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %876 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %875)
  %877 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %876, double 0x0000000000000000)
  %878 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %877, double 0x4054000000000000)
  %879 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %878, i32 60)
  %880 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %874, %struct.UiNode* %879)
  %881 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %869, %struct.UiNode* %880)
  call void @show(%struct.Ui* %864, i8* bitcast ({ i64, [54 x i8] }* @.str.31 to i8*), %struct.UiNode* %881)
  %882 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %883 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %884 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %883)
  %885 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %884, i32 320)
  %886 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %885, i32 320)
  %887 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %886, i32 60)
  %888 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %889 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %888)
  %890 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %889)
  %891 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %890)
  %892 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %891, i32 10)
  %893 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %892, i32 10)
  %894 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %895 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %894)
  %896 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %895, double 0x0000000000000000)
  %897 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %896, double 0x4054000000000000)
  %898 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %897, i32 60)
  %899 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %893, %struct.UiNode* %898)
  %900 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %887, %struct.UiNode* %899)
  call void @show(%struct.Ui* %882, i8* bitcast ({ i64, [58 x i8] }* @.str.32 to i8*), %struct.UiNode* %900)
  %901 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %902 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %903 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %902)
  %904 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %903)
  %905 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %904)
  %906 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %905, i32 100)
  %907 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %906, i32 100)
  %908 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %909 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %908)
  %910 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %909, i32 50)
  %911 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %910, i32 10)
  %912 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %907, %struct.UiNode* %911)
  %913 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %914 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %913)
  %915 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %914, i32 50)
  %916 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %915, i32 10)
  %917 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %912, %struct.UiNode* %916)
  %918 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %919 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %918)
  %920 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %919, i32 50)
  %921 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %920, i32 10)
  %922 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %917, %struct.UiNode* %921)
  %923 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %924 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %923)
  %925 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %924, i32 50)
  %926 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %925, i32 10)
  %927 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %922, %struct.UiNode* %926)
  %928 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %929 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %928)
  %930 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %929, i32 50)
  %931 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %930, i32 10)
  %932 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %927, %struct.UiNode* %931)
  %933 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %934 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %933)
  %935 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %934, i32 50)
  %936 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %935, i32 10)
  %937 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %932, %struct.UiNode* %936)
  call void @show(%struct.Ui* %901, i8* bitcast ({ i64, [35 x i8] }* @.str.33 to i8*), %struct.UiNode* %937)
  %938 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %939 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %940 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %939)
  %941 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %940, i32 320)
  %942 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %941, i32 320)
  %943 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %942, i32 60)
  %944 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %945 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %944)
  %946 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %945)
  %947 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %946)
  %948 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %947)
  %949 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %948, i32 10)
  %950 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %951 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %950)
  %952 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %951, double 0x0000000000000000)
  %953 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %952, double 0x4054000000000000)
  %954 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %953, i32 20)
  %955 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %949, %struct.UiNode* %954)
  %956 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %957 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %956)
  %958 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %957, double 0x0000000000000000)
  %959 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %958, double 0x4054000000000000)
  %960 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %959, i32 20)
  %961 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %955, %struct.UiNode* %960)
  %962 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %963 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %962)
  %964 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %963, double 0x0000000000000000)
  %965 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %964, double 0x4054000000000000)
  %966 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %965, i32 20)
  %967 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %961, %struct.UiNode* %966)
  %968 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %943, %struct.UiNode* %967)
  call void @show(%struct.Ui* %938, i8* bitcast ({ i64, [50 x i8] }* @.str.34 to i8*), %struct.UiNode* %968)
  %969 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %970 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %971 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %970)
  %972 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %971, i32 320)
  %973 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %972, i32 320)
  %974 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %973, i32 60)
  %975 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %976 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %975)
  %977 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %976)
  %978 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %977)
  %979 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %978)
  %980 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %979, i32 10)
  %981 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %980, i32 10)
  %982 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %983 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %982)
  %984 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %983, double 0x0000000000000000)
  %985 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %984, double 0x4054000000000000)
  %986 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %985, i32 20)
  %987 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %981, %struct.UiNode* %986)
  %988 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %989 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %988)
  %990 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %989, double 0x0000000000000000)
  %991 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %990, double 0x4054000000000000)
  %992 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %991, i32 20)
  %993 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %987, %struct.UiNode* %992)
  %994 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %995 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %994)
  %996 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %995, double 0x0000000000000000)
  %997 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %996, double 0x4054000000000000)
  %998 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %997, i32 20)
  %999 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %993, %struct.UiNode* %998)
  %1000 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %974, %struct.UiNode* %999)
  call void @show(%struct.Ui* %969, i8* bitcast ({ i64, [54 x i8] }* @.str.35 to i8*), %struct.UiNode* %1000)
  %1001 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1002 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1003 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1002)
  %1004 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1003)
  %1005 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %1004)
  %1006 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1005, i32 100)
  %1007 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1006, i32 100)
  %1008 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1009 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1008)
  %1010 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1009, i32 50)
  %1011 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1010, i32 10)
  %1012 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1007, %struct.UiNode* %1011)
  call void @show(%struct.Ui* %1001, i8* bitcast ({ i64, [42 x i8] }* @.str.36 to i8*), %struct.UiNode* %1012)
  %1013 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1014 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1015 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1014)
  %1016 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1015)
  %1017 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %1016)
  %1018 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1017, i32 140)
  %1019 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1018, i32 120)
  %1020 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1021 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1020)
  %1022 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1021, i32 50)
  %1023 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1022, i32 10)
  %1024 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1019, %struct.UiNode* %1023)
  %1025 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1026 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1025)
  %1027 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1026, i32 50)
  %1028 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1027, i32 10)
  %1029 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1024, %struct.UiNode* %1028)
  %1030 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1031 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1030)
  %1032 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1031, i32 50)
  %1033 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1032, i32 10)
  %1034 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1029, %struct.UiNode* %1033)
  %1035 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1036 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1035)
  %1037 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1036, i32 50)
  %1038 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1037, i32 10)
  %1039 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1034, %struct.UiNode* %1038)
  %1040 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1041 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1040)
  %1042 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1041, i32 50)
  %1043 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1042, i32 10)
  %1044 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1039, %struct.UiNode* %1043)
  call void @show(%struct.Ui* %1013, i8* bitcast ({ i64, [26 x i8] }* @.str.37 to i8*), %struct.UiNode* %1044)
  %1045 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1046 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1047 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1046)
  %1048 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1047)
  %1049 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %1048)
  %1050 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1049, i32 130)
  %1051 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1050, i32 100)
  %1052 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1053 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1052)
  %1054 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1053, i32 50)
  %1055 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1054, i32 10)
  %1056 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1051, %struct.UiNode* %1055)
  %1057 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1058 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1057)
  %1059 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1058, i32 50)
  %1060 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1059, i32 10)
  %1061 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1056, %struct.UiNode* %1060)
  %1062 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1063 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1062)
  %1064 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1063, i32 50)
  %1065 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1064, i32 10)
  %1066 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1061, %struct.UiNode* %1065)
  %1067 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1068 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1067)
  %1069 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1068, i32 50)
  %1070 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1069, i32 10)
  %1071 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1066, %struct.UiNode* %1070)
  %1072 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1073 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1072)
  %1074 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1073, i32 50)
  %1075 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1074, i32 10)
  %1076 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1071, %struct.UiNode* %1075)
  call void @show(%struct.Ui* %1045, i8* bitcast ({ i64, [27 x i8] }* @.str.38 to i8*), %struct.UiNode* %1076)
  %1077 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1078 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1079 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1078)
  %1080 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1079)
  %1081 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %1080)
  %1082 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1081, i32 130)
  %1083 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1082, i32 100)
  %1084 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1085 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1084)
  %1086 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1085, i32 50)
  %1087 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1086, i32 10)
  %1088 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1083, %struct.UiNode* %1087)
  %1089 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1090 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1089)
  %1091 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1090, i32 50)
  %1092 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1091, i32 10)
  %1093 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1088, %struct.UiNode* %1092)
  %1094 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1095 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1094)
  %1096 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1095, i32 50)
  %1097 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1096, i32 10)
  %1098 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1093, %struct.UiNode* %1097)
  %1099 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1100 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1099)
  %1101 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1100, i32 50)
  %1102 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1101, i32 10)
  %1103 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1098, %struct.UiNode* %1102)
  %1104 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1105 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1104)
  %1106 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1105, i32 50)
  %1107 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1106, i32 10)
  %1108 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1103, %struct.UiNode* %1107)
  call void @show(%struct.Ui* %1077, i8* bitcast ({ i64, [20 x i8] }* @.str.39 to i8*), %struct.UiNode* %1108)
  %1109 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1110 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1111 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1110)
  %1112 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1111, i32 320)
  %1113 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1112, i32 320)
  %1114 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %1113, i32 60)
  %1115 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1116 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1115)
  %1117 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %1116)
  %1118 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %1117)
  %1119 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1118, i32 10)
  %1120 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1121 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1120)
  %1122 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %1121, double 0x0000000000000000)
  %1123 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %1122, double 0x4054000000000000)
  %1124 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1123, i32 60)
  %1125 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1119, %struct.UiNode* %1124)
  %1126 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1114, %struct.UiNode* %1125)
  call void @show(%struct.Ui* %1109, i8* bitcast ({ i64, [47 x i8] }* @.str.40 to i8*), %struct.UiNode* %1126)
  %1127 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1128 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1129 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1128)
  %1130 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1129, i32 320)
  %1131 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1130, i32 320)
  %1132 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %1131, i32 60)
  %1133 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1134 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1133)
  %1135 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %1134)
  %1136 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %1135)
  %1137 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1136, i32 10)
  %1138 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %1137, i32 10)
  %1139 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1140 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1139)
  %1141 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %1140, double 0x0000000000000000)
  %1142 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %1141, double 0x4054000000000000)
  %1143 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1142, i32 60)
  %1144 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1138, %struct.UiNode* %1143)
  %1145 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1132, %struct.UiNode* %1144)
  call void @show(%struct.Ui* %1127, i8* bitcast ({ i64, [51 x i8] }* @.str.41 to i8*), %struct.UiNode* %1145)
  %1146 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1147 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1148 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1147)
  %1149 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1148, i32 320)
  %1150 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1149, i32 320)
  %1151 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %1150, i32 60)
  %1152 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1153 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1152)
  %1154 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1153)
  %1155 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %1154)
  %1156 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %1155)
  %1157 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1156, i32 10)
  %1158 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1159 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1158)
  %1160 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %1159, double 0x0000000000000000)
  %1161 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %1160, double 0x4054000000000000)
  %1162 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1161, i32 20)
  %1163 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1157, %struct.UiNode* %1162)
  %1164 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1165 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1164)
  %1166 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %1165, double 0x0000000000000000)
  %1167 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %1166, double 0x4054000000000000)
  %1168 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1167, i32 20)
  %1169 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1163, %struct.UiNode* %1168)
  %1170 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1171 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1170)
  %1172 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %1171, double 0x0000000000000000)
  %1173 = call %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* %1172, double 0x4054000000000000)
  %1174 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1173, i32 20)
  %1175 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1169, %struct.UiNode* %1174)
  %1176 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1151, %struct.UiNode* %1175)
  call void @show(%struct.Ui* %1146, i8* bitcast ({ i64, [43 x i8] }* @.str.42 to i8*), %struct.UiNode* %1176)
  %1177 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1178 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1179 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1178)
  %1180 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1179)
  %1181 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1180)
  %1182 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1181, i32 150)
  %1183 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1182, i32 100)
  %1184 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1185 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1184)
  %1186 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1185, i32 50)
  %1187 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1183, %struct.UiNode* %1186)
  %1188 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1189 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1188)
  %1190 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1189, i32 50)
  %1191 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1187, %struct.UiNode* %1190)
  %1192 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1193 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1192)
  %1194 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1193, i32 50)
  %1195 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1191, %struct.UiNode* %1194)
  %1196 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1197 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1196)
  %1198 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1197, i32 50)
  %1199 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1195, %struct.UiNode* %1198)
  %1200 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1201 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1200)
  %1202 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1201, i32 50)
  %1203 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1199, %struct.UiNode* %1202)
  call void @show(%struct.Ui* %1177, i8* bitcast ({ i64, [22 x i8] }* @.str.43 to i8*), %struct.UiNode* %1203)
  %1204 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1205 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1206 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1205)
  %1207 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1206)
  %1208 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1207)
  %1209 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1208, i32 100)
  %1210 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1209, i32 150)
  %1211 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1212 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1211)
  %1213 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1212, i32 50)
  %1214 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1215 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1214)
  %1216 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1215, double 0x3FF0000000000000)
  %1217 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1216, double 0x0000000000000000)
  %1218 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1213, %struct.UiNode* %1217)
  %1219 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1210, %struct.UiNode* %1218)
  %1220 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1221 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1220)
  %1222 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1221, double 0x3FF0000000000000)
  %1223 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1222, double 0x0000000000000000)
  %1224 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1223, i32 50)
  %1225 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1219, %struct.UiNode* %1224)
  %1226 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1227 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1226)
  %1228 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1227, i32 50)
  %1229 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1225, %struct.UiNode* %1228)
  %1230 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1231 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1230)
  %1232 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1231, i32 50)
  %1233 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1229, %struct.UiNode* %1232)
  %1234 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1235 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1234)
  %1236 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1235, i32 50)
  %1237 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1233, %struct.UiNode* %1236)
  call void @show(%struct.Ui* %1204, i8* bitcast ({ i64, [29 x i8] }* @.str.44 to i8*), %struct.UiNode* %1237)
  %1238 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1239 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1240 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1239)
  %1241 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1240)
  %1242 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1243 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1242)
  %1244 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %1243)
  %1245 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1244)
  %1246 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1245, i32 100)
  %1247 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1246, i32 100)
  %1248 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1249 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1248)
  %1250 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1249)
  %1251 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1250, i32 10)
  %1252 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1251, i32 10)
  %1253 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1247, %struct.UiNode* %1252)
  %1254 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1241, %struct.UiNode* %1253)
  call void @show(%struct.Ui* %1238, i8* bitcast ({ i64, [52 x i8] }* @.str.45 to i8*), %struct.UiNode* %1254)
  %1255 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1256 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1257 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1256)
  %1258 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1257)
  %1259 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1258)
  %1260 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1259, i32 150)
  %1261 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1260, i32 100)
  %1262 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1263 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1262)
  %1264 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1263, i32 50)
  %1265 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1261, %struct.UiNode* %1264)
  %1266 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1267 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1266)
  %1268 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1267, i32 50)
  %1269 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1265, %struct.UiNode* %1268)
  %1270 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1271 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1270)
  %1272 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1271, i32 50)
  %1273 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1269, %struct.UiNode* %1272)
  %1274 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1275 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1274)
  %1276 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1275, i32 50)
  %1277 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1273, %struct.UiNode* %1276)
  %1278 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1279 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1278)
  %1280 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1279, i32 50)
  %1281 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1277, %struct.UiNode* %1280)
  call void @show(%struct.Ui* %1255, i8* bitcast ({ i64, [26 x i8] }* @.str.46 to i8*), %struct.UiNode* %1281)
  %1282 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1283 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1284 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1283)
  %1285 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1284)
  %1286 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1285)
  %1287 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1286, i32 150)
  %1288 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1287, i32 100)
  %1289 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1290 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1289)
  %1291 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1290, i32 50)
  %1292 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1293 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1292)
  %1294 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1293, double 0x3FF0000000000000)
  %1295 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1294, double 0x0000000000000000)
  %1296 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1291, %struct.UiNode* %1295)
  %1297 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1288, %struct.UiNode* %1296)
  %1298 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1299 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1298)
  %1300 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1299, i32 50)
  %1301 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1297, %struct.UiNode* %1300)
  %1302 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1303 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1302)
  %1304 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1303, i32 50)
  %1305 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1301, %struct.UiNode* %1304)
  %1306 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1307 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1306)
  %1308 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1307, i32 50)
  %1309 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1305, %struct.UiNode* %1308)
  %1310 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1311 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1310)
  %1312 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1311, i32 50)
  %1313 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1309, %struct.UiNode* %1312)
  call void @show(%struct.Ui* %1282, i8* bitcast ({ i64, [40 x i8] }* @.str.47 to i8*), %struct.UiNode* %1313)
  %1314 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1315 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1316 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1315)
  %1317 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1316)
  %1318 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1317)
  %1319 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1318, i32 150)
  %1320 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1319, i32 100)
  %1321 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1322 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1321)
  %1323 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1322, i32 50)
  %1324 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1320, %struct.UiNode* %1323)
  %1325 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1326 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1325)
  %1327 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1326, i32 50)
  %1328 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1327, i32 60)
  %1329 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1324, %struct.UiNode* %1328)
  %1330 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1331 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1330)
  %1332 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1331, i32 50)
  %1333 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1329, %struct.UiNode* %1332)
  %1334 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1335 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1334)
  %1336 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1335, i32 50)
  %1337 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1333, %struct.UiNode* %1336)
  %1338 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1339 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1338)
  %1340 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1339, i32 50)
  %1341 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1337, %struct.UiNode* %1340)
  call void @show(%struct.Ui* %1314, i8* bitcast ({ i64, [44 x i8] }* @.str.48 to i8*), %struct.UiNode* %1341)
  %1342 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1343 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1344 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1343)
  %1345 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1344)
  %1346 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1345)
  %1347 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1346, i32 150)
  %1348 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1347, i32 100)
  %1349 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1350 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1349)
  %1351 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1350, i32 50)
  %1352 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1348, %struct.UiNode* %1351)
  %1353 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1354 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1353)
  %1355 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1354, double 0x3FF0000000000000)
  %1356 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1355, double 0x0000000000000000)
  %1357 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1356, i32 50)
  %1358 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1352, %struct.UiNode* %1357)
  %1359 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1360 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1359)
  %1361 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1360, i32 50)
  %1362 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1358, %struct.UiNode* %1361)
  %1363 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1364 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1363)
  %1365 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1364, double 0x3FF0000000000000)
  %1366 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1365, double 0x0000000000000000)
  %1367 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1366, i32 50)
  %1368 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1362, %struct.UiNode* %1367)
  %1369 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1370 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1369)
  %1371 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1370, i32 50)
  %1372 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1368, %struct.UiNode* %1371)
  call void @show(%struct.Ui* %1342, i8* bitcast ({ i64, [36 x i8] }* @.str.49 to i8*), %struct.UiNode* %1372)
  %1373 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1374 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1375 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1374)
  %1376 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1375)
  %1377 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1376)
  %1378 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1377, i32 150)
  %1379 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1378, i32 100)
  %1380 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1381 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1380)
  %1382 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1381, i32 50)
  %1383 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1379, %struct.UiNode* %1382)
  %1384 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1385 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1384)
  %1386 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1385, double 0x3FF0000000000000)
  %1387 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1386, double 0x0000000000000000)
  %1388 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1387, i32 50)
  %1389 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1383, %struct.UiNode* %1388)
  %1390 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1391 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1390)
  %1392 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1391, i32 50)
  %1393 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1389, %struct.UiNode* %1392)
  %1394 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1395 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1394)
  %1396 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %1395, double 0x3FF0000000000000)
  %1397 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %1396, double 0x0000000000000000)
  %1398 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %1397, double 0x0000000000000000)
  %1399 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1398, i32 50)
  %1400 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1393, %struct.UiNode* %1399)
  %1401 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1402 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1401)
  %1403 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1402, i32 50)
  %1404 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1400, %struct.UiNode* %1403)
  call void @show(%struct.Ui* %1373, i8* bitcast ({ i64, [46 x i8] }* @.str.50 to i8*), %struct.UiNode* %1404)
  %1405 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1406 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1407 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1406)
  %1408 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1407)
  %1409 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1408)
  %1410 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1409, i32 150)
  %1411 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1410, i32 100)
  %1412 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1413 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1412)
  %1414 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1413, i32 50)
  %1415 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1411, %struct.UiNode* %1414)
  %1416 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1417 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1416)
  %1418 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1417, i32 50)
  %1419 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %1418, i32 10)
  %1420 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1415, %struct.UiNode* %1419)
  %1421 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1422 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1421)
  %1423 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1422, i32 50)
  %1424 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1420, %struct.UiNode* %1423)
  %1425 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1426 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1425)
  %1427 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1426, i32 50)
  %1428 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %1427, i32 10)
  %1429 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1424, %struct.UiNode* %1428)
  %1430 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1431 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1430)
  %1432 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1431, i32 50)
  %1433 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1429, %struct.UiNode* %1432)
  call void @show(%struct.Ui* %1405, i8* bitcast ({ i64, [38 x i8] }* @.str.51 to i8*), %struct.UiNode* %1433)
  %1434 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1435 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1436 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1435)
  %1437 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1436)
  %1438 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1437)
  %1439 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1438, i32 150)
  %1440 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1439, i32 100)
  %1441 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1442 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1441)
  %1443 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1442, i32 50)
  %1444 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1440, %struct.UiNode* %1443)
  %1445 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1446 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1445)
  %1447 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1446, i32 50)
  %1448 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %1447, i32 20)
  %1449 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1444, %struct.UiNode* %1448)
  %1450 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1451 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1450)
  %1452 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1451, i32 50)
  %1453 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1449, %struct.UiNode* %1452)
  %1454 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1455 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1454)
  %1456 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1455, i32 50)
  %1457 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1453, %struct.UiNode* %1456)
  %1458 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1459 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1458)
  %1460 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1459, i32 50)
  %1461 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1457, %struct.UiNode* %1460)
  call void @show(%struct.Ui* %1434, i8* bitcast ({ i64, [42 x i8] }* @.str.52 to i8*), %struct.UiNode* %1461)
  %1462 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1463 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1464 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1463)
  %1465 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1464)
  %1466 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1465)
  %1467 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1466, i32 150)
  %1468 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1467, i32 100)
  %1469 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1470 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1469)
  %1471 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1470, i32 50)
  %1472 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1468, %struct.UiNode* %1471)
  %1473 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1474 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1473)
  %1475 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1474, i32 50)
  %1476 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %1475, i32 80)
  %1477 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1472, %struct.UiNode* %1476)
  %1478 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1479 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1478)
  %1480 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1479, i32 50)
  %1481 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1477, %struct.UiNode* %1480)
  %1482 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1483 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1482)
  %1484 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1483, i32 50)
  %1485 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1481, %struct.UiNode* %1484)
  %1486 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1487 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1486)
  %1488 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1487, i32 50)
  %1489 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1485, %struct.UiNode* %1488)
  call void @show(%struct.Ui* %1462, i8* bitcast ({ i64, [42 x i8] }* @.str.53 to i8*), %struct.UiNode* %1489)
  %1490 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1491 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1492 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1491)
  %1493 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1492)
  %1494 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1493)
  %1495 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1494, i32 150)
  %1496 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1495, i32 100)
  %1497 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1498 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1497)
  %1499 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1498, i32 50)
  %1500 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1496, %struct.UiNode* %1499)
  %1501 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1502 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1501)
  %1503 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1502, i32 50)
  %1504 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %1503, i32 10)
  %1505 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1500, %struct.UiNode* %1504)
  %1506 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1507 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1506)
  %1508 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1507, i32 50)
  %1509 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1505, %struct.UiNode* %1508)
  %1510 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1511 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1510)
  %1512 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1511, i32 50)
  %1513 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %1512, i32 10)
  %1514 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1509, %struct.UiNode* %1513)
  %1515 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1516 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1515)
  %1517 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1516, i32 50)
  %1518 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1514, %struct.UiNode* %1517)
  call void @show(%struct.Ui* %1490, i8* bitcast ({ i64, [39 x i8] }* @.str.54 to i8*), %struct.UiNode* %1518)
  %1519 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1520 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1521 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1520)
  %1522 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1521)
  %1523 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1522)
  %1524 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1523, i32 150)
  %1525 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1524, i32 100)
  %1526 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1527 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1526)
  %1528 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1527, i32 50)
  %1529 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1525, %struct.UiNode* %1528)
  %1530 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1531 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1530)
  %1532 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1531, i32 50)
  %1533 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1529, %struct.UiNode* %1532)
  call void @show(%struct.Ui* %1519, i8* bitcast ({ i64, [42 x i8] }* @.str.55 to i8*), %struct.UiNode* %1533)
  %1534 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1535 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1536 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1535)
  %1537 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1536)
  %1538 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %1537)
  %1539 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1538, i32 150)
  %1540 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1539, i32 100)
  %1541 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1542 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1541)
  %1543 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1542, i32 100)
  %1544 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1545 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1544)
  %1546 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1545, i32 50)
  %1547 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1546, i32 150)
  %1548 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1543, %struct.UiNode* %1547)
  %1549 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1540, %struct.UiNode* %1548)
  call void @show(%struct.Ui* %1534, i8* bitcast ({ i64, [31 x i8] }* @.str.56 to i8*), %struct.UiNode* %1549)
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
