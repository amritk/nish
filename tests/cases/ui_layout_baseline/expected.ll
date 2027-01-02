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

@.str.0 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"align_baseline\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"align_baseline_child\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"align_baseline_child_auto_margin_cross_end\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"align_baseline_child_auto_margin_cross_start\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"align_baseline_child_margin\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"align_baseline_child_multiline\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"align_baseline_child_multiline_no_override_on_secondline\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"align_baseline_child_multiline_override\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"align_baseline_child_padding\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"align_baseline_column\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"align_baseline_double_nested_child\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"align_baseline_multiline\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"align_baseline_multiline_column2\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"align_baseline_multiline_column\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"align_baseline_multiline_row_and_column\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"align_baseline_nested_child\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"align_baseline_nested_column\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"align_baseline_nested_container\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"align_baseline_wrap_reverse\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"align_baseline_wrap_reverse_overflow_margin_bottom\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"H\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"align_baseline_wrap_reverse_overflow_margin_top\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"flex_align_items_baseline_text\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"X\00" }, align 8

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
  %4 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %3)
  %5 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %4, i32 100)
  %6 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %5, i32 100)
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %8, i32 50)
  %10 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %9, i32 50)
  %11 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %6, %struct.UiNode* %10)
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %12)
  %14 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %13, i32 50)
  %15 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %14, i32 20)
  %16 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %15)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [15 x i8] }* @.str.0 to i8*), %struct.UiNode* %16)
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %18)
  %20 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %19)
  %21 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %20, i32 100)
  %22 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %21, i32 100)
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %23)
  %25 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %24, i32 50)
  %26 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %25, i32 50)
  %27 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %22, %struct.UiNode* %26)
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %28)
  %30 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %29, i32 50)
  %31 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %30, i32 20)
  %32 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %33 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %32)
  %34 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %33, i32 50)
  %35 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %34, i32 10)
  %36 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %31, %struct.UiNode* %35)
  %37 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %36)
  call void @show(%struct.Ui* %17, i8* bitcast ({ i64, [21 x i8] }* @.str.1 to i8*), %struct.UiNode* %37)
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %39)
  %41 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %40)
  %42 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %41, i32 200)
  %43 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %42, i32 100)
  %44 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %45 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %44)
  %46 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %45, i32 50)
  %47 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %46, i32 40)
  %48 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %49 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %48)
  %50 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %49, i32 50)
  %51 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %50, i32 20)
  %52 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %47, %struct.UiNode* %51)
  %53 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %43, %struct.UiNode* %52)
  %54 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %55 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %54)
  %56 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %55, i32 50)
  %57 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %56, i32 60)
  %58 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %59 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %58)
  %60 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %59, i32 50)
  %61 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %60, i32 30)
  %62 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %57, %struct.UiNode* %61)
  %63 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %53, %struct.UiNode* %62)
  %64 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %65 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %64)
  %66 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %65, i32 50)
  %67 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %66, i32 50)
  %68 = call %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* %67)
  %69 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %70 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %69)
  %71 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %70, i32 50)
  %72 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %71, i32 45)
  %73 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %68, %struct.UiNode* %72)
  %74 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %63, %struct.UiNode* %73)
  call void @show(%struct.Ui* %38, i8* bitcast ({ i64, [43 x i8] }* @.str.2 to i8*), %struct.UiNode* %74)
  %75 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %76 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %77 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %76)
  %78 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %77)
  %79 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %78, i32 200)
  %80 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %79, i32 100)
  %81 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %82 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %81)
  %83 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %82, i32 50)
  %84 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %83, i32 40)
  %85 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %86 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %85)
  %87 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %86, i32 50)
  %88 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %87, i32 20)
  %89 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %84, %struct.UiNode* %88)
  %90 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %80, %struct.UiNode* %89)
  %91 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %92 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %91)
  %93 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %92, i32 50)
  %94 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %93, i32 60)
  %95 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %96 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %95)
  %97 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %96, i32 50)
  %98 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %97, i32 30)
  %99 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %94, %struct.UiNode* %98)
  %100 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %90, %struct.UiNode* %99)
  %101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %102 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %101)
  %103 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %102, i32 50)
  %104 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %103, i32 50)
  %105 = call %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* %104)
  %106 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %107 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %106)
  %108 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %107, i32 50)
  %109 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %108, i32 45)
  %110 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %105, %struct.UiNode* %109)
  %111 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %100, %struct.UiNode* %110)
  call void @show(%struct.Ui* %75, i8* bitcast ({ i64, [45 x i8] }* @.str.3 to i8*), %struct.UiNode* %111)
  %112 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %113 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %114 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %113)
  %115 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %114)
  %116 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %115, i32 100)
  %117 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %116, i32 100)
  %118 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %119 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %118)
  %120 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %119, i32 50)
  %121 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %120, i32 50)
  %122 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %121, i32 5)
  %123 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %117, %struct.UiNode* %122)
  %124 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %125 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %124)
  %126 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %125, i32 50)
  %127 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %126, i32 20)
  %128 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %129 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %128)
  %130 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %129, i32 50)
  %131 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %130, i32 10)
  %132 = call %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* %131, i32 5)
  %133 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %127, %struct.UiNode* %132)
  %134 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %123, %struct.UiNode* %133)
  call void @show(%struct.Ui* %112, i8* bitcast ({ i64, [28 x i8] }* @.str.4 to i8*), %struct.UiNode* %134)
  %135 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %136 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %137 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %136)
  %138 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %137)
  %139 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %138, i32 100)
  %140 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %141 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %140)
  %142 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %141, i32 50)
  %143 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %142, i32 60)
  %144 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %139, %struct.UiNode* %143)
  %145 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %146 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %145)
  %147 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %146)
  %148 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %147, i32 50)
  %149 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %150 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %149)
  %151 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %150, i32 25)
  %152 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %151, i32 20)
  %153 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %148, %struct.UiNode* %152)
  %154 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %155 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %154)
  %156 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %155, i32 25)
  %157 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %156, i32 10)
  %158 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %153, %struct.UiNode* %157)
  %159 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %160 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %159)
  %161 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %160, i32 25)
  %162 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %161, i32 20)
  %163 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %158, %struct.UiNode* %162)
  %164 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %165 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %164)
  %166 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %165, i32 25)
  %167 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %166, i32 10)
  %168 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %163, %struct.UiNode* %167)
  %169 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %144, %struct.UiNode* %168)
  call void @show(%struct.Ui* %135, i8* bitcast ({ i64, [31 x i8] }* @.str.5 to i8*), %struct.UiNode* %169)
  %170 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %171 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %172 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %171)
  %173 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %172)
  %174 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %173, i32 100)
  %175 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %174, i32 100)
  %176 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %177 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %176)
  %178 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %177, i32 50)
  %179 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %178, i32 60)
  %180 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %175, %struct.UiNode* %179)
  %181 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %182 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %181)
  %183 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %182)
  %184 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %183, i32 50)
  %185 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %184, i32 25)
  %186 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %187 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %186)
  %188 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %187, i32 25)
  %189 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %188, i32 20)
  %190 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %185, %struct.UiNode* %189)
  %191 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %192 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %191)
  %193 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %192, i32 25)
  %194 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %193, i32 10)
  %195 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %190, %struct.UiNode* %194)
  %196 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %197 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %196)
  %198 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %197, i32 25)
  %199 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %198, i32 20)
  %200 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %195, %struct.UiNode* %199)
  %201 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %202 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %201)
  %203 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %202)
  %204 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %203, i32 25)
  %205 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %204, i32 10)
  %206 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %200, %struct.UiNode* %205)
  %207 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %180, %struct.UiNode* %206)
  call void @show(%struct.Ui* %170, i8* bitcast ({ i64, [57 x i8] }* @.str.6 to i8*), %struct.UiNode* %207)
  %208 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %209 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %210 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %209)
  %211 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %210)
  %212 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %211, i32 100)
  %213 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %212, i32 100)
  %214 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %215 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %214)
  %216 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %215, i32 50)
  %217 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %216, i32 60)
  %218 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %213, %struct.UiNode* %217)
  %219 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %220 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %219)
  %221 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %220)
  %222 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %221, i32 50)
  %223 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %222, i32 25)
  %224 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %225 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %224)
  %226 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %225, i32 25)
  %227 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %226, i32 20)
  %228 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %223, %struct.UiNode* %227)
  %229 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %230 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %229)
  %231 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %230)
  %232 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %231, i32 25)
  %233 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %232, i32 10)
  %234 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %228, %struct.UiNode* %233)
  %235 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %236 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %235)
  %237 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %236, i32 25)
  %238 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %237, i32 20)
  %239 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %234, %struct.UiNode* %238)
  %240 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %241 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %240)
  %242 = call %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* %241)
  %243 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %242, i32 25)
  %244 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %243, i32 10)
  %245 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %239, %struct.UiNode* %244)
  %246 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %218, %struct.UiNode* %245)
  call void @show(%struct.Ui* %208, i8* bitcast ({ i64, [40 x i8] }* @.str.7 to i8*), %struct.UiNode* %246)
  %247 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %248 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %249 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %248)
  %250 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %249)
  %251 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %250, i32 100)
  %252 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %251, i32 100)
  %253 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %252, i32 5)
  %254 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %255 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %254)
  %256 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %255, i32 50)
  %257 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %256, i32 50)
  %258 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %253, %struct.UiNode* %257)
  %259 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %260 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %259)
  %261 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %260, i32 50)
  %262 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %261, i32 20)
  %263 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %262, i32 5)
  %264 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %265 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %264)
  %266 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %265, i32 50)
  %267 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %266, i32 10)
  %268 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %263, %struct.UiNode* %267)
  %269 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %258, %struct.UiNode* %268)
  call void @show(%struct.Ui* %247, i8* bitcast ({ i64, [29 x i8] }* @.str.8 to i8*), %struct.UiNode* %269)
  %270 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %271 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %272 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %271)
  %273 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %272)
  %274 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %273, i32 100)
  %275 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %274, i32 100)
  %276 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %277 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %276)
  %278 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %277, i32 50)
  %279 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %278, i32 50)
  %280 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %275, %struct.UiNode* %279)
  %281 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %282 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %281)
  %283 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %282, i32 50)
  %284 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %283, i32 20)
  %285 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %280, %struct.UiNode* %284)
  call void @show(%struct.Ui* %270, i8* bitcast ({ i64, [22 x i8] }* @.str.9 to i8*), %struct.UiNode* %285)
  %286 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %287 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %288 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %287)
  %289 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %288)
  %290 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %289, i32 100)
  %291 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %290, i32 100)
  %292 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %293 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %292)
  %294 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %293, i32 50)
  %295 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %294, i32 50)
  %296 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %297 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %296)
  %298 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %297, i32 50)
  %299 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %298, i32 20)
  %300 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %295, %struct.UiNode* %299)
  %301 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %291, %struct.UiNode* %300)
  %302 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %303 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %302)
  %304 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %303, i32 50)
  %305 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %304, i32 20)
  %306 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %307 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %306)
  %308 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %307, i32 50)
  %309 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %308, i32 15)
  %310 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %305, %struct.UiNode* %309)
  %311 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %301, %struct.UiNode* %310)
  call void @show(%struct.Ui* %286, i8* bitcast ({ i64, [35 x i8] }* @.str.10 to i8*), %struct.UiNode* %311)
  %312 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %313 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %314 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %313)
  %315 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %314)
  %316 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %315)
  %317 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %316, i32 100)
  %318 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %317, i32 100)
  %319 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %320 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %319)
  %321 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %320, i32 50)
  %322 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %321, i32 50)
  %323 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %318, %struct.UiNode* %322)
  %324 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %325 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %324)
  %326 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %325, i32 50)
  %327 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %326, i32 20)
  %328 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %329 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %328)
  %330 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %329, i32 50)
  %331 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %330, i32 10)
  %332 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %327, %struct.UiNode* %331)
  %333 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %323, %struct.UiNode* %332)
  %334 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %335 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %334)
  %336 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %335, i32 50)
  %337 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %336, i32 20)
  %338 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %339 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %338)
  %340 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %339, i32 50)
  %341 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %340, i32 10)
  %342 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %337, %struct.UiNode* %341)
  %343 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %333, %struct.UiNode* %342)
  %344 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %345 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %344)
  %346 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %345, i32 50)
  %347 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %346, i32 50)
  %348 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %343, %struct.UiNode* %347)
  call void @show(%struct.Ui* %312, i8* bitcast ({ i64, [25 x i8] }* @.str.11 to i8*), %struct.UiNode* %348)
  %349 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %350 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %351 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %350)
  %352 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %351)
  %353 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %352)
  %354 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %353, i32 100)
  %355 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %354, i32 100)
  %356 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %357 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %356)
  %358 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %357, i32 50)
  %359 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %358, i32 50)
  %360 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %355, %struct.UiNode* %359)
  %361 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %362 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %361)
  %363 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %362, i32 30)
  %364 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %363, i32 50)
  %365 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %366 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %365)
  %367 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %366, i32 20)
  %368 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %367, i32 20)
  %369 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %364, %struct.UiNode* %368)
  %370 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %360, %struct.UiNode* %369)
  %371 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %372 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %371)
  %373 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %372, i32 40)
  %374 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %373, i32 70)
  %375 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %376 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %375)
  %377 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %376, i32 10)
  %378 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %377, i32 10)
  %379 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %374, %struct.UiNode* %378)
  %380 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %370, %struct.UiNode* %379)
  %381 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %382 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %381)
  %383 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %382, i32 50)
  %384 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %383, i32 20)
  %385 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %380, %struct.UiNode* %384)
  call void @show(%struct.Ui* %349, i8* bitcast ({ i64, [33 x i8] }* @.str.12 to i8*), %struct.UiNode* %385)
  %386 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %387 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %388 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %387)
  %389 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %388)
  %390 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %389)
  %391 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %390, i32 100)
  %392 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %391, i32 100)
  %393 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %394 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %393)
  %395 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %394, i32 50)
  %396 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %395, i32 50)
  %397 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %392, %struct.UiNode* %396)
  %398 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %399 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %398)
  %400 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %399, i32 30)
  %401 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %400, i32 50)
  %402 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %403 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %402)
  %404 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %403, i32 20)
  %405 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %404, i32 20)
  %406 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %401, %struct.UiNode* %405)
  %407 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %397, %struct.UiNode* %406)
  %408 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %409 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %408)
  %410 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %409, i32 40)
  %411 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %410, i32 70)
  %412 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %413 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %412)
  %414 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %413, i32 10)
  %415 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %414, i32 10)
  %416 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %411, %struct.UiNode* %415)
  %417 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %407, %struct.UiNode* %416)
  %418 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %419 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %418)
  %420 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %419, i32 50)
  %421 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %420, i32 20)
  %422 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %417, %struct.UiNode* %421)
  call void @show(%struct.Ui* %386, i8* bitcast ({ i64, [32 x i8] }* @.str.13 to i8*), %struct.UiNode* %422)
  %423 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %424 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %425 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %424)
  %426 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %425)
  %427 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %426)
  %428 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %427, i32 100)
  %429 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %428, i32 100)
  %430 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %431 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %430)
  %432 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %431, i32 50)
  %433 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %432, i32 50)
  %434 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %429, %struct.UiNode* %433)
  %435 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %436 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %435)
  %437 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %436, i32 50)
  %438 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %437, i32 50)
  %439 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %440 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %439)
  %441 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %440, i32 50)
  %442 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %441, i32 10)
  %443 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %438, %struct.UiNode* %442)
  %444 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %434, %struct.UiNode* %443)
  %445 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %446 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %445)
  %447 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %446, i32 50)
  %448 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %447, i32 20)
  %449 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %450 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %449)
  %451 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %450, i32 50)
  %452 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %451, i32 10)
  %453 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %448, %struct.UiNode* %452)
  %454 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %444, %struct.UiNode* %453)
  %455 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %456 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %455)
  %457 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %456, i32 50)
  %458 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %457, i32 20)
  %459 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %454, %struct.UiNode* %458)
  call void @show(%struct.Ui* %423, i8* bitcast ({ i64, [40 x i8] }* @.str.14 to i8*), %struct.UiNode* %459)
  %460 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %461 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %462 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %461)
  %463 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %462)
  %464 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %463, i32 100)
  %465 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %464, i32 100)
  %466 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %467 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %466)
  %468 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %467, i32 50)
  %469 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %468, i32 50)
  %470 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %465, %struct.UiNode* %469)
  %471 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %472 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %471)
  %473 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %472, i32 50)
  %474 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %473, i32 20)
  %475 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %476 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %475)
  %477 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %476, i32 50)
  %478 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %477, i32 10)
  %479 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %474, %struct.UiNode* %478)
  %480 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %470, %struct.UiNode* %479)
  call void @show(%struct.Ui* %460, i8* bitcast ({ i64, [28 x i8] }* @.str.15 to i8*), %struct.UiNode* %480)
  %481 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %482 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %483 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %482)
  %484 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %483)
  %485 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %484, i32 100)
  %486 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %485, i32 100)
  %487 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %488 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %487)
  %489 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %488, i32 50)
  %490 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %489, i32 60)
  %491 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %486, %struct.UiNode* %490)
  %492 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %493 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %492)
  %494 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %495 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %494)
  %496 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %495, i32 50)
  %497 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %496, i32 80)
  %498 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %499 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %498)
  %500 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %499, i32 50)
  %501 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %500, i32 30)
  %502 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %497, %struct.UiNode* %501)
  %503 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %504 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %503)
  %505 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %504, i32 50)
  %506 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %505, i32 40)
  %507 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %502, %struct.UiNode* %506)
  %508 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %493, %struct.UiNode* %507)
  %509 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %491, %struct.UiNode* %508)
  call void @show(%struct.Ui* %481, i8* bitcast ({ i64, [29 x i8] }* @.str.16 to i8*), %struct.UiNode* %509)
  %510 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %511 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %512 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %511)
  %513 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %512)
  %514 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %513, i32 100)
  %515 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %514, i32 100)
  %516 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %517 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %516)
  %518 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %517, i32 50)
  %519 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %518, i32 50)
  %520 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %515, %struct.UiNode* %519)
  %521 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %522 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %521)
  %523 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %522, i32 50)
  %524 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %523, i32 40)
  %525 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %524, i32 5)
  %526 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %527 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %526)
  %528 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %527, i32 25)
  %529 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %528, i32 10)
  %530 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %525, %struct.UiNode* %529)
  %531 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %520, %struct.UiNode* %530)
  call void @show(%struct.Ui* %510, i8* bitcast ({ i64, [32 x i8] }* @.str.17 to i8*), %struct.UiNode* %531)
  %532 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %533 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %534 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %533)
  %535 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %534)
  %536 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %535)
  %537 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %536, i32 100)
  %538 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %537, i32 100)
  %539 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %540 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %539)
  %541 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %540, i32 60)
  %542 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %541, i32 20)
  %543 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %538, %struct.UiNode* %542)
  %544 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %545 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %544)
  %546 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %545, i32 40)
  %547 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %546, i32 40)
  %548 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %543, %struct.UiNode* %547)
  %549 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %550 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %549)
  %551 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %550, i32 60)
  %552 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %551, i32 30)
  %553 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %548, %struct.UiNode* %552)
  %554 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %555 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %554)
  %556 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %555, i32 40)
  %557 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %556, i32 10)
  %558 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %553, %struct.UiNode* %557)
  call void @show(%struct.Ui* %532, i8* bitcast ({ i64, [28 x i8] }* @.str.18 to i8*), %struct.UiNode* %558)
  %559 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %560 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %561 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %560)
  %562 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %561)
  %563 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %562)
  %564 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %563, i32 40)
  %565 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %564, i32 40)
  %566 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %567 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %566, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %568 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %567, double 0x3FF0000000000000)
  %569 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %568, i32 22)
  %570 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %569, i32 25)
  %571 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %565, %struct.UiNode* %570)
  call void @show(%struct.Ui* %559, i8* bitcast ({ i64, [51 x i8] }* @.str.19 to i8*), %struct.UiNode* %571)
  %572 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %573 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %574 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %573)
  %575 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %574)
  %576 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %575)
  %577 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %576, i32 40)
  %578 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %577, i32 40)
  %579 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %580 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %579, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %581 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %580, double 0x3FF0000000000000)
  %582 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %581, i32 22)
  %583 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %582, i32 25)
  %584 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %578, %struct.UiNode* %583)
  call void @show(%struct.Ui* %572, i8* bitcast ({ i64, [48 x i8] }* @.str.21 to i8*), %struct.UiNode* %584)
  %585 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %586 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %587 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %586)
  %588 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %587, i32 100)
  %589 = call %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* %588)
  %590 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %591 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %590, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  %592 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %591, i32 25)
  %593 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %589, %struct.UiNode* %592)
  %594 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %595 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %594, i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*))
  %596 = call %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* %595, i32 25)
  %597 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %593, %struct.UiNode* %596)
  call void @show(%struct.Ui* %585, i8* bitcast ({ i64, [31 x i8] }* @.str.22 to i8*), %struct.UiNode* %597)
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
