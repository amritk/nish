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

@.str.0 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_center_should_size_based_on_content\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"align_flex_start_with_shrinking_children\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"align_flex_start_with_shrinking_children_with_stretch\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_flex_start_with_stretching_children\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"align_items_center\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"align_items_center_child_with_margin_bigger_than_parent\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"align_items_center_child_without_margin_bigger_than_parent\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_items_center_justify_content_center\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"align_items_center_min_max_with_padding\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"align_items_center_with_child_margin\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"align_items_center_with_height_with_padding_border_with_wrap\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [76 x i8] } { i64 75, [76 x i8] c"align_items_center_with_max_height_percentage_with_align_content_flex_start\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"align_items_center_with_max_height_with_align_content_flex_start\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"align_items_center_with_max_height_with_padding_border\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [76 x i8] } { i64 75, [76 x i8] c"align_items_center_with_min_height_percentage_with_align_content_flex_start\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"align_items_center_with_min_height_with_align_content_flex_start\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"align_items_center_with_min_height_with_align_content_flex_start_with_wrap\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"align_items_center_with_min_height_with_padding_border\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"align_items_flex_end\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"align_items_flex_end_child_with_margin_bigger_than_parent\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"align_items_flex_end_child_without_margin_bigger_than_parent\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"align_items_flex_start\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"align_items_min_max\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"align_items_stretch\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"align_items_stretch_min_cross\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"align_self_baseline\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"align_self_center\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"align_self_center_undefined_max_height\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"align_self_flex_end\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"align_self_flex_end_override_flex_start\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"align_self_flex_start\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"align_self_self_end\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"align_self_self_end_wrap_reverse\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"align_self_self_start\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"align_stretch_should_size_based_on_parent\00" }, align 8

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
  %4 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %3)
  %5 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %4, i32 100)
  %6 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %5, i32 100)
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %8)
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %10)
  %12 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %11, double 0x3FF0000000000000)
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 20)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 20)
  %17 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %12, %struct.UiNode* %16)
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %9, %struct.UiNode* %17)
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %6, %struct.UiNode* %18)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [42 x i8] }* @.str.0 to i8*), %struct.UiNode* %19)
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %21)
  %23 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %22, i32 500)
  %24 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %23, i32 500)
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %25)
  %27 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %26)
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %28)
  %30 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %29, double 0x3FF0000000000000)
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %32 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %31)
  %33 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %32, double 0x3FF0000000000000)
  %34 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %30, %struct.UiNode* %33)
  %35 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %34)
  %36 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %24, %struct.UiNode* %35)
  call void @show(%struct.Ui* %20, i8* bitcast ({ i64, [41 x i8] }* @.str.1 to i8*), %struct.UiNode* %36)
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %38)
  %40 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %39, i32 500)
  %41 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %40, i32 500)
  %42 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %43 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %42)
  %44 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %43)
  %45 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %46 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %45)
  %47 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %46)
  %48 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %47, double 0x3FF0000000000000)
  %49 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %50 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %49)
  %51 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %50, double 0x3FF0000000000000)
  %52 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %48, %struct.UiNode* %51)
  %53 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %44, %struct.UiNode* %52)
  %54 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %41, %struct.UiNode* %53)
  call void @show(%struct.Ui* %37, i8* bitcast ({ i64, [54 x i8] }* @.str.2 to i8*), %struct.UiNode* %54)
  %55 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %56 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %57 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %56)
  %58 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %57, i32 500)
  %59 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %58, i32 500)
  %60 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %61 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %60)
  %62 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %61)
  %63 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %64 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %63)
  %65 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %64, double 0x3FF0000000000000)
  %66 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %67 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %66)
  %68 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %67, double 0x3FF0000000000000)
  %69 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %65, %struct.UiNode* %68)
  %70 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %62, %struct.UiNode* %69)
  %71 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %59, %struct.UiNode* %70)
  call void @show(%struct.Ui* %55, i8* bitcast ({ i64, [42 x i8] }* @.str.3 to i8*), %struct.UiNode* %71)
  %72 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %73 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %74 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %73)
  %75 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %74)
  %76 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %75, i32 100)
  %77 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %76, i32 100)
  %78 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %79 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %78)
  %80 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %79, i32 10)
  %81 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %80, i32 10)
  %82 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %77, %struct.UiNode* %81)
  call void @show(%struct.Ui* %72, i8* bitcast ({ i64, [19 x i8] }* @.str.4 to i8*), %struct.UiNode* %82)
  %83 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %84 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %85 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %84)
  %86 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %85)
  %87 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %86)
  %88 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %87, i32 50)
  %89 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %88, i32 50)
  %90 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %91 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %90)
  %92 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %91)
  %93 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %94 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %93)
  %95 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %94, i32 50)
  %96 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %95, i32 50)
  %97 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %96, i32 10)
  %98 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %97, i32 10)
  %99 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %92, %struct.UiNode* %98)
  %100 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %89, %struct.UiNode* %99)
  call void @show(%struct.Ui* %83, i8* bitcast ({ i64, [56 x i8] }* @.str.5 to i8*), %struct.UiNode* %100)
  %101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %102 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %103 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %102)
  %104 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %103)
  %105 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %104)
  %106 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %105, i32 50)
  %107 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %106, i32 50)
  %108 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %109 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %108)
  %110 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %109)
  %111 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %112 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %111)
  %113 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %112, i32 70)
  %114 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %113, i32 70)
  %115 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %110, %struct.UiNode* %114)
  %116 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %107, %struct.UiNode* %115)
  call void @show(%struct.Ui* %101, i8* bitcast ({ i64, [59 x i8] }* @.str.6 to i8*), %struct.UiNode* %116)
  %117 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %118 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %119 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %118)
  %120 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %119, i32 500)
  %121 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %120, i32 500)
  %122 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %123 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %122)
  %124 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %123)
  %125 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %124)
  %126 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %125, i32 50)
  %127 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %128 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %127)
  %129 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %128)
  %130 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %129)
  %131 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %130, double 0x4059000000000000)
  %132 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %131, i32 10)
  %133 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %132, i32 10)
  %134 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %135 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %134, i8* bitcast ({ i64, [1 x i8] }* @.str.8 to i8*))
  %136 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %135, i32 10)
  %137 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %136, i32 10)
  %138 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %133, %struct.UiNode* %137)
  %139 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %126, %struct.UiNode* %138)
  %140 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %121, %struct.UiNode* %139)
  call void @show(%struct.Ui* %117, i8* bitcast ({ i64, [42 x i8] }* @.str.7 to i8*), %struct.UiNode* %140)
  %141 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %142 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %143 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %142)
  %144 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %143)
  %145 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %144, i32 320)
  %146 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %145, i32 72)
  %147 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %146, i32 320)
  %148 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %147, i32 504)
  %149 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %148, i32 8)
  %150 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %149, i32 8)
  %151 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %152 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %151)
  %153 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %152, i32 62)
  %154 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %153, i32 62)
  %155 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %150, %struct.UiNode* %154)
  call void @show(%struct.Ui* %141, i8* bitcast ({ i64, [40 x i8] }* @.str.9 to i8*), %struct.UiNode* %155)
  %156 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %157 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %158 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %157)
  %159 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %158)
  %160 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %159, i32 100)
  %161 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %160, i32 100)
  %162 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %163 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %162)
  %164 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %163, i32 10)
  %165 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %164, i32 10)
  %166 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %165, i32 10)
  %167 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %161, %struct.UiNode* %166)
  call void @show(%struct.Ui* %156, i8* bitcast ({ i64, [37 x i8] }* @.str.10 to i8*), %struct.UiNode* %167)
  %168 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %169 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %170 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %169)
  %171 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %172 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %171)
  %173 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %172)
  %174 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %173)
  %175 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %174)
  %176 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %175, i32 100)
  %177 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %176, i32 100)
  %178 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %179 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %178)
  %180 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %179, i32 10)
  %181 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %180, i32 10)
  %182 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %177, %struct.UiNode* %181)
  %183 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %184 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %183)
  %185 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %184, i32 10)
  %186 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %185, i32 20)
  %187 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %182, %struct.UiNode* %186)
  %188 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %170, %struct.UiNode* %187)
  %189 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %190 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %189)
  %191 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %190)
  %192 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %191)
  %193 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %192, i32 100)
  %194 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %193, i32 100)
  %195 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %196 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %195)
  %197 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %196, i32 10)
  %198 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %197, i32 10)
  %199 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %194, %struct.UiNode* %198)
  %200 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %201 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %200)
  %202 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %201, i32 10)
  %203 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %202, i32 20)
  %204 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %199, %struct.UiNode* %203)
  %205 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %188, %struct.UiNode* %204)
  call void @show(%struct.Ui* %168, i8* bitcast ({ i64, [61 x i8] }* @.str.11 to i8*), %struct.UiNode* %205)
  %206 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %207 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %208 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %207)
  %209 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %208, i32 100)
  %210 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %209, i32 100)
  %211 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %212 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %211)
  %213 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %212)
  %214 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %213)
  %215 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %214, i32 100)
  %216 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %215, i32 100)
  %217 = call %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* %216, double 0x4049000000000000)
  %218 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %219 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %218)
  %220 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %219, i32 10)
  %221 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %220, i32 10)
  %222 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %217, %struct.UiNode* %221)
  %223 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %224 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %223)
  %225 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %224, i32 10)
  %226 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %225, i32 20)
  %227 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %222, %struct.UiNode* %226)
  %228 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %210, %struct.UiNode* %227)
  call void @show(%struct.Ui* %206, i8* bitcast ({ i64, [76 x i8] }* @.str.12 to i8*), %struct.UiNode* %228)
  %229 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %230 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %231 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %230)
  %232 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %231)
  %233 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %232)
  %234 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %233, i32 100)
  %235 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %234, i32 100)
  %236 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %237 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %236)
  %238 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %237, i32 10)
  %239 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %238, i32 50)
  %240 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %235, %struct.UiNode* %239)
  %241 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %242 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %241)
  %243 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %242, i32 10)
  %244 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %243, i32 150)
  %245 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %240, %struct.UiNode* %244)
  call void @show(%struct.Ui* %229, i8* bitcast ({ i64, [65 x i8] }* @.str.13 to i8*), %struct.UiNode* %245)
  %246 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %247 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %248 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %247)
  %249 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %250 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %249)
  %251 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %250)
  %252 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %251)
  %253 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %252, i32 100)
  %254 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %253, i32 100)
  %255 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %254, i32 10)
  %256 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %255, i32 10)
  %257 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %258 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %257)
  %259 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %258, i32 10)
  %260 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %259, i32 10)
  %261 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %256, %struct.UiNode* %260)
  %262 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %263 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %262)
  %264 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %263, i32 10)
  %265 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %264, i32 150)
  %266 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %261, %struct.UiNode* %265)
  %267 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %248, %struct.UiNode* %266)
  %268 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %269 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %268)
  %270 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %269)
  %271 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %270)
  %272 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %271)
  %273 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %272, i32 100)
  %274 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %273, i32 100)
  %275 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %274, i32 10)
  %276 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %275, i32 10)
  %277 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %278 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %277)
  %279 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %278, i32 10)
  %280 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %279, i32 10)
  %281 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %276, %struct.UiNode* %280)
  %282 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %283 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %282)
  %284 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %283, i32 10)
  %285 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %284, i32 150)
  %286 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %281, %struct.UiNode* %285)
  %287 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %267, %struct.UiNode* %286)
  call void @show(%struct.Ui* %246, i8* bitcast ({ i64, [55 x i8] }* @.str.14 to i8*), %struct.UiNode* %287)
  %288 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %289 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %290 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %289)
  %291 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %290, i32 100)
  %292 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %291, i32 100)
  %293 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %294 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %293)
  %295 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %294)
  %296 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %295)
  %297 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %296, i32 100)
  %298 = call %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* %297, double 0x4059000000000000)
  %299 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %300 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %299)
  %301 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %300, i32 10)
  %302 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %301, i32 10)
  %303 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %298, %struct.UiNode* %302)
  %304 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %305 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %304)
  %306 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %305, i32 10)
  %307 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %306, i32 20)
  %308 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %303, %struct.UiNode* %307)
  %309 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %292, %struct.UiNode* %308)
  call void @show(%struct.Ui* %288, i8* bitcast ({ i64, [76 x i8] }* @.str.15 to i8*), %struct.UiNode* %309)
  %310 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %311 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %312 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %311)
  %313 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %312)
  %314 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %313)
  %315 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %314, i32 100)
  %316 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %315, i32 100)
  %317 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %318 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %317)
  %319 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %318, i32 10)
  %320 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %319, i32 10)
  %321 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %316, %struct.UiNode* %320)
  %322 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %323 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %322)
  %324 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %323, i32 10)
  %325 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %324, i32 20)
  %326 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %321, %struct.UiNode* %325)
  call void @show(%struct.Ui* %310, i8* bitcast ({ i64, [65 x i8] }* @.str.16 to i8*), %struct.UiNode* %326)
  %327 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %328 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %329 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %328)
  %330 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %331 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %330)
  %332 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %331)
  %333 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %332)
  %334 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %333)
  %335 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %334, i32 100)
  %336 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %335, i32 100)
  %337 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %338 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %337)
  %339 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %338, i32 10)
  %340 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %339, i32 10)
  %341 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %336, %struct.UiNode* %340)
  %342 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %343 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %342)
  %344 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %343, i32 10)
  %345 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %344, i32 20)
  %346 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %341, %struct.UiNode* %345)
  %347 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %329, %struct.UiNode* %346)
  %348 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %349 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %348)
  %350 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %349)
  %351 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %350)
  %352 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %351, i32 100)
  %353 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %352, i32 100)
  %354 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %355 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %354)
  %356 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %355, i32 10)
  %357 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %356, i32 10)
  %358 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %353, %struct.UiNode* %357)
  %359 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %360 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %359)
  %361 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %360, i32 10)
  %362 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %361, i32 20)
  %363 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %358, %struct.UiNode* %362)
  %364 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %347, %struct.UiNode* %363)
  %365 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %366 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %365)
  %367 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %366)
  %368 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %367, i32 100)
  %369 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %368, i32 100)
  %370 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %371 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %370)
  %372 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %371, i32 10)
  %373 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %372, i32 10)
  %374 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %369, %struct.UiNode* %373)
  %375 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %376 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %375)
  %377 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %376, i32 10)
  %378 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %377, i32 20)
  %379 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %374, %struct.UiNode* %378)
  %380 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %364, %struct.UiNode* %379)
  %381 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %382 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %381)
  %383 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %382)
  %384 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %383)
  %385 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %384, i32 100)
  %386 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %385, i32 100)
  %387 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %388 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %387)
  %389 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %388, i32 10)
  %390 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %389, i32 10)
  %391 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %386, %struct.UiNode* %390)
  %392 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %393 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %392)
  %394 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %393, i32 10)
  %395 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %394, i32 20)
  %396 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %391, %struct.UiNode* %395)
  %397 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %380, %struct.UiNode* %396)
  call void @show(%struct.Ui* %327, i8* bitcast ({ i64, [75 x i8] }* @.str.17 to i8*), %struct.UiNode* %397)
  %398 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %399 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %400 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %399)
  %401 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %402 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %401)
  %403 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %402)
  %404 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %403)
  %405 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %404, i32 100)
  %406 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %405, i32 100)
  %407 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %406, i32 8)
  %408 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %407, i32 7)
  %409 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %410 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %409)
  %411 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %410, i32 10)
  %412 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %411, i32 10)
  %413 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %408, %struct.UiNode* %412)
  %414 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %415 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %414)
  %416 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %415, i32 10)
  %417 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %416, i32 20)
  %418 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %413, %struct.UiNode* %417)
  %419 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %400, %struct.UiNode* %418)
  %420 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %421 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %420)
  %422 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %421)
  %423 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %422)
  %424 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %423)
  %425 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %424, i32 100)
  %426 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %425, i32 100)
  %427 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %426, i32 8)
  %428 = call %struct.UiNode* @nish.UiNode.border(%struct.UiNode* %427, i32 7)
  %429 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %430 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %429)
  %431 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %430, i32 10)
  %432 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %431, i32 10)
  %433 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %428, %struct.UiNode* %432)
  %434 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %435 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %434)
  %436 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %435, i32 10)
  %437 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %436, i32 20)
  %438 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %433, %struct.UiNode* %437)
  %439 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %419, %struct.UiNode* %438)
  call void @show(%struct.Ui* %398, i8* bitcast ({ i64, [55 x i8] }* @.str.18 to i8*), %struct.UiNode* %439)
  %440 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %441 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %442 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %441)
  %443 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %442)
  %444 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %443, i32 100)
  %445 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %444, i32 100)
  %446 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %447 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %446)
  %448 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %447, i32 10)
  %449 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %448, i32 10)
  %450 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %445, %struct.UiNode* %449)
  call void @show(%struct.Ui* %440, i8* bitcast ({ i64, [21 x i8] }* @.str.19 to i8*), %struct.UiNode* %450)
  %451 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %452 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %453 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %452)
  %454 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %453)
  %455 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %454)
  %456 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %455, i32 50)
  %457 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %456, i32 50)
  %458 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %459 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %458)
  %460 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %459)
  %461 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %462 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %461)
  %463 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %462, i32 50)
  %464 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %463, i32 50)
  %465 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %464, i32 10)
  %466 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %465, i32 10)
  %467 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %460, %struct.UiNode* %466)
  %468 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %457, %struct.UiNode* %467)
  call void @show(%struct.Ui* %451, i8* bitcast ({ i64, [58 x i8] }* @.str.20 to i8*), %struct.UiNode* %468)
  %469 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %470 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %471 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %470)
  %472 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %471)
  %473 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %472)
  %474 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %473, i32 50)
  %475 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %474, i32 50)
  %476 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %477 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %476)
  %478 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %477)
  %479 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %480 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %479)
  %481 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %480, i32 70)
  %482 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %481, i32 70)
  %483 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %478, %struct.UiNode* %482)
  %484 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %475, %struct.UiNode* %483)
  call void @show(%struct.Ui* %469, i8* bitcast ({ i64, [61 x i8] }* @.str.21 to i8*), %struct.UiNode* %484)
  %485 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %486 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %487 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %486)
  %488 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %487)
  %489 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %488, i32 100)
  %490 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %489, i32 100)
  %491 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %492 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %491)
  %493 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %492, i32 10)
  %494 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %493, i32 10)
  %495 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %490, %struct.UiNode* %494)
  call void @show(%struct.Ui* %485, i8* bitcast ({ i64, [23 x i8] }* @.str.22 to i8*), %struct.UiNode* %495)
  %496 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %497 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %498 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %497)
  %499 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %498)
  %500 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %499, i32 100)
  %501 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %500, i32 100)
  %502 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %501, i32 200)
  %503 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %504 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %503)
  %505 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %504, i32 60)
  %506 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %505, i32 60)
  %507 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %502, %struct.UiNode* %506)
  call void @show(%struct.Ui* %496, i8* bitcast ({ i64, [20 x i8] }* @.str.23 to i8*), %struct.UiNode* %507)
  %508 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %509 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %510 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %509)
  %511 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %510, i32 100)
  %512 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %511, i32 100)
  %513 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %514 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %513)
  %515 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %514, i32 10)
  %516 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %512, %struct.UiNode* %515)
  call void @show(%struct.Ui* %508, i8* bitcast ({ i64, [20 x i8] }* @.str.24 to i8*), %struct.UiNode* %516)
  %517 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %518 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %519 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %518)
  %520 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %519, i32 400)
  %521 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %520, i32 50)
  %522 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %523 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %522)
  %524 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %523, double 0x0000000000000000)
  %525 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %524, i32 36)
  %526 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %521, %struct.UiNode* %525)
  call void @show(%struct.Ui* %517, i8* bitcast ({ i64, [30 x i8] }* @.str.25 to i8*), %struct.UiNode* %526)
  %527 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %528 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %529 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %528)
  %530 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %529, i32 100)
  %531 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %530, i32 100)
  %532 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %533 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %532)
  %534 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %533)
  %535 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %534, i32 50)
  %536 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %535, i32 50)
  %537 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %531, %struct.UiNode* %536)
  %538 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %539 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %538)
  %540 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %539)
  %541 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %540, i32 50)
  %542 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %541, i32 20)
  %543 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %544 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %543)
  %545 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %544, i32 50)
  %546 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %545, i32 10)
  %547 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %542, %struct.UiNode* %546)
  %548 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %537, %struct.UiNode* %547)
  call void @show(%struct.Ui* %527, i8* bitcast ({ i64, [20 x i8] }* @.str.26 to i8*), %struct.UiNode* %548)
  %549 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %550 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %551 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %550)
  %552 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %551, i32 100)
  %553 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %552, i32 100)
  %554 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %555 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %554)
  %556 = call %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* %555)
  %557 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %556, i32 10)
  %558 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %557, i32 10)
  %559 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %553, %struct.UiNode* %558)
  call void @show(%struct.Ui* %549, i8* bitcast ({ i64, [18 x i8] }* @.str.27 to i8*), %struct.UiNode* %559)
  %560 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %561 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %562 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %561)
  %563 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %562, i32 280)
  %564 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %563, i32 52)
  %565 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %566 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %565)
  %567 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %566, i32 240)
  %568 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %567, i32 44)
  %569 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %564, %struct.UiNode* %568)
  %570 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %571 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %570)
  %572 = call %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* %571)
  %573 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %572, i32 40)
  %574 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %573, i32 56)
  %575 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %569, %struct.UiNode* %574)
  call void @show(%struct.Ui* %560, i8* bitcast ({ i64, [39 x i8] }* @.str.28 to i8*), %struct.UiNode* %575)
  %576 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %577 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %578 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %577)
  %579 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %578, i32 100)
  %580 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %579, i32 100)
  %581 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %582 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %581)
  %583 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %582)
  %584 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %583, i32 10)
  %585 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %584, i32 10)
  %586 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %580, %struct.UiNode* %585)
  call void @show(%struct.Ui* %576, i8* bitcast ({ i64, [20 x i8] }* @.str.29 to i8*), %struct.UiNode* %586)
  %587 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %588 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %589 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %588)
  %590 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %589)
  %591 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %590, i32 100)
  %592 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %591, i32 100)
  %593 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %594 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %593)
  %595 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %594)
  %596 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %595, i32 10)
  %597 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %596, i32 10)
  %598 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %592, %struct.UiNode* %597)
  call void @show(%struct.Ui* %587, i8* bitcast ({ i64, [40 x i8] }* @.str.30 to i8*), %struct.UiNode* %598)
  %599 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %600 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %601 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %600)
  %602 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %601, i32 100)
  %603 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %602, i32 100)
  %604 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %605 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %604)
  %606 = call %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* %605)
  %607 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %606, i32 10)
  %608 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %607, i32 10)
  %609 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %603, %struct.UiNode* %608)
  call void @show(%struct.Ui* %599, i8* bitcast ({ i64, [22 x i8] }* @.str.31 to i8*), %struct.UiNode* %609)
  %610 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %611 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %612 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %611)
  %613 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %612, i32 100)
  %614 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %613, i32 100)
  %615 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %616 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %615)
  %617 = call %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* %616)
  %618 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %617, i32 10)
  %619 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %618, i32 10)
  %620 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %614, %struct.UiNode* %619)
  call void @show(%struct.Ui* %610, i8* bitcast ({ i64, [20 x i8] }* @.str.32 to i8*), %struct.UiNode* %620)
  %621 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %622 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %623 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %622)
  %624 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %623)
  %625 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %624, i32 100)
  %626 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %625, i32 100)
  %627 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %628 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %627)
  %629 = call %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* %628)
  %630 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %629, i32 10)
  %631 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %630, i32 10)
  %632 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %626, %struct.UiNode* %631)
  call void @show(%struct.Ui* %621, i8* bitcast ({ i64, [33 x i8] }* @.str.33 to i8*), %struct.UiNode* %632)
  %633 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %634 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %635 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %634)
  %636 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %635, i32 100)
  %637 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %636, i32 100)
  %638 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %639 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %638)
  %640 = call %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* %639)
  %641 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %640, i32 10)
  %642 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %641, i32 10)
  %643 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %637, %struct.UiNode* %642)
  call void @show(%struct.Ui* %633, i8* bitcast ({ i64, [22 x i8] }* @.str.34 to i8*), %struct.UiNode* %643)
  %644 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %645 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %646 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %645)
  %647 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %646, i32 100)
  %648 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %647, i32 100)
  %649 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %650 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %649)
  %651 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %650)
  %652 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %653 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %652)
  %654 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %653, double 0x3FF0000000000000)
  %655 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %656 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %655)
  %657 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %656, i32 20)
  %658 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %657, i32 20)
  %659 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %654, %struct.UiNode* %658)
  %660 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %651, %struct.UiNode* %659)
  %661 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %648, %struct.UiNode* %660)
  call void @show(%struct.Ui* %644, i8* bitcast ({ i64, [42 x i8] }* @.str.35 to i8*), %struct.UiNode* %661)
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
