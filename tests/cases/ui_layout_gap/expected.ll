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

@.str.0 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"gap_column_gap_child_margins\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"gap_column_gap_determines_parent_width\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"gap_column_gap_flexible\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"gap_column_gap_flexible_undefined_parent\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"gap_column_gap_fractional_flex_grow\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"gap_column_gap_fractional_flex_shrink\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"gap_column_gap_inflexible\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"gap_column_gap_inflexible_undefined_parent\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"gap_column_gap_justify_center\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"gap_column_gap_justify_flex_end\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"gap_column_gap_justify_flex_start\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"gap_column_gap_justify_space_around\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"gap_column_gap_justify_space_between\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"gap_column_gap_justify_space_evenly\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"gap_column_gap_mixed_flexible\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"gap_column_gap_row_gap_wrapping\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"gap_column_gap_start_index\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"gap_column_gap_wrap_align_center\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"gap_column_gap_wrap_align_flex_end\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"gap_column_gap_wrap_align_flex_start\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"gap_column_gap_wrap_align_space_around\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"gap_column_gap_wrap_align_space_between\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"gap_column_gap_wrap_align_stretch\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"gap_column_row_gap_wrapping\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"gap_row_gap_align_items_end\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"gap_row_gap_align_items_stretch\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"gap_row_gap_column_child_margins\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"gap_row_gap_determines_parent_height\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"gap_row_gap_row_wrap_child_margins\00" }, align 8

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
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 80)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 100)
  %6 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %5, i32 10)
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %8, double 0x3FF0000000000000)
  %10 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %9, double 0x0000000000000000)
  %11 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %10, i32 2)
  %12 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %11, i32 2)
  %13 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %6, %struct.UiNode* %12)
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %15 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %14)
  %16 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %15, double 0x3FF0000000000000)
  %17 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %16, double 0x0000000000000000)
  %18 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %17, i32 10)
  %19 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %18, i32 10)
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %13, %struct.UiNode* %19)
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %21)
  %23 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %22, double 0x3FF0000000000000)
  %24 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %23, double 0x0000000000000000)
  %25 = call %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* %24, i32 15)
  %26 = call %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* %25, i32 15)
  %27 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %20, %struct.UiNode* %26)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [29 x i8] }* @.str.0 to i8*), %struct.UiNode* %27)
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %30 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %29)
  %31 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %30)
  %32 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %31, i32 100)
  %33 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %32, i32 10)
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %34)
  %36 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %35, i32 10)
  %37 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %33, %struct.UiNode* %36)
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %38)
  %40 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %39, i32 20)
  %41 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %37, %struct.UiNode* %40)
  %42 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %43 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %42)
  %44 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %43, i32 30)
  %45 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %41, %struct.UiNode* %44)
  call void @show(%struct.Ui* %28, i8* bitcast ({ i64, [39 x i8] }* @.str.1 to i8*), %struct.UiNode* %45)
  %46 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %47 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %48 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %47)
  %49 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %48, i32 80)
  %50 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %49, i32 100)
  %51 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %50, i32 10)
  %52 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %51, i32 20)
  %53 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %54 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %53)
  %55 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %54, double 0x3FF0000000000000)
  %56 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %55, double 0x0000000000000000)
  %57 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %52, %struct.UiNode* %56)
  %58 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %59 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %58)
  %60 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %59, double 0x3FF0000000000000)
  %61 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %60, double 0x0000000000000000)
  %62 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %57, %struct.UiNode* %61)
  %63 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %64 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %63)
  %65 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %64, double 0x3FF0000000000000)
  %66 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %65, double 0x0000000000000000)
  %67 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %62, %struct.UiNode* %66)
  call void @show(%struct.Ui* %46, i8* bitcast ({ i64, [24 x i8] }* @.str.2 to i8*), %struct.UiNode* %67)
  %68 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %69 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %70 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %69)
  %71 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %70, i32 100)
  %72 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %71, i32 10)
  %73 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %72, i32 20)
  %74 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %75 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %74)
  %76 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %75, double 0x3FF0000000000000)
  %77 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %76, double 0x0000000000000000)
  %78 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %73, %struct.UiNode* %77)
  %79 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %80 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %79)
  %81 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %80, double 0x3FF0000000000000)
  %82 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %81, double 0x0000000000000000)
  %83 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %78, %struct.UiNode* %82)
  %84 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %85 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %84)
  %86 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %85, double 0x3FF0000000000000)
  %87 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %86, double 0x0000000000000000)
  %88 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %83, %struct.UiNode* %87)
  call void @show(%struct.Ui* %68, i8* bitcast ({ i64, [41 x i8] }* @.str.3 to i8*), %struct.UiNode* %88)
  %89 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %90 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %91 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %90)
  %92 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %91, i32 200)
  %93 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %92, i32 40)
  %94 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %93, i32 20)
  %95 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %96 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %95)
  %97 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %96, double 0x3FD0000000000000)
  %98 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %97, i32 40)
  %99 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %94, %struct.UiNode* %98)
  %100 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %101 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %100)
  %102 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %101, double 0x3FD0000000000000)
  %103 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %102, i32 40)
  %104 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %99, %struct.UiNode* %103)
  call void @show(%struct.Ui* %89, i8* bitcast ({ i64, [36 x i8] }* @.str.4 to i8*), %struct.UiNode* %104)
  %105 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %106 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %107 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %106)
  %108 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %107, i32 100)
  %109 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %108, i32 40)
  %110 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %109, i32 20)
  %111 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %112 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %111)
  %113 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %112, double 0x3FD0000000000000)
  %114 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %113, i32 60)
  %115 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %110, %struct.UiNode* %114)
  %116 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %117 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %116)
  %118 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %117, double 0x3FD0000000000000)
  %119 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %118, i32 60)
  %120 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %115, %struct.UiNode* %119)
  call void @show(%struct.Ui* %105, i8* bitcast ({ i64, [38 x i8] }* @.str.5 to i8*), %struct.UiNode* %120)
  %121 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %122 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %123 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %122)
  %124 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %123, i32 80)
  %125 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %124, i32 100)
  %126 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %125, i32 10)
  %127 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %128 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %127)
  %129 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %128, i32 20)
  %130 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %126, %struct.UiNode* %129)
  %131 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %132 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %131)
  %133 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %132, i32 20)
  %134 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %130, %struct.UiNode* %133)
  %135 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %136 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %135)
  %137 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %136, i32 20)
  %138 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %134, %struct.UiNode* %137)
  call void @show(%struct.Ui* %121, i8* bitcast ({ i64, [26 x i8] }* @.str.6 to i8*), %struct.UiNode* %138)
  %139 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %140 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %141 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %140)
  %142 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %141, i32 100)
  %143 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %142, i32 10)
  %144 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %145 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %144)
  %146 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %145, i32 20)
  %147 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %143, %struct.UiNode* %146)
  %148 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %149 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %148)
  %150 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %149, i32 20)
  %151 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %147, %struct.UiNode* %150)
  %152 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %153 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %152)
  %154 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %153, i32 20)
  %155 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %151, %struct.UiNode* %154)
  call void @show(%struct.Ui* %139, i8* bitcast ({ i64, [43 x i8] }* @.str.7 to i8*), %struct.UiNode* %155)
  %156 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %157 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %158 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %157)
  %159 = call %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* %158)
  %160 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %159, i32 100)
  %161 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %160, i32 100)
  %162 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %161, i32 10)
  %163 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %164 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %163)
  %165 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %164, i32 20)
  %166 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %162, %struct.UiNode* %165)
  %167 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %168 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %167)
  %169 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %168, i32 20)
  %170 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %166, %struct.UiNode* %169)
  %171 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %172 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %171)
  %173 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %172, i32 20)
  %174 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %170, %struct.UiNode* %173)
  call void @show(%struct.Ui* %156, i8* bitcast ({ i64, [30 x i8] }* @.str.8 to i8*), %struct.UiNode* %174)
  %175 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %176 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %177 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %176)
  %178 = call %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* %177)
  %179 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %178, i32 100)
  %180 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %179, i32 100)
  %181 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %180, i32 10)
  %182 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %183 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %182)
  %184 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %183, i32 20)
  %185 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %181, %struct.UiNode* %184)
  %186 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %187 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %186)
  %188 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %187, i32 20)
  %189 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %185, %struct.UiNode* %188)
  %190 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %191 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %190)
  %192 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %191, i32 20)
  %193 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %189, %struct.UiNode* %192)
  call void @show(%struct.Ui* %175, i8* bitcast ({ i64, [32 x i8] }* @.str.9 to i8*), %struct.UiNode* %193)
  %194 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %195 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %196 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %195)
  %197 = call %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* %196)
  %198 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %197, i32 100)
  %199 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %198, i32 100)
  %200 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %199, i32 10)
  %201 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %202 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %201)
  %203 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %202, i32 20)
  %204 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %200, %struct.UiNode* %203)
  %205 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %206 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %205)
  %207 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %206, i32 20)
  %208 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %204, %struct.UiNode* %207)
  %209 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %210 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %209)
  %211 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %210, i32 20)
  %212 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %208, %struct.UiNode* %211)
  call void @show(%struct.Ui* %194, i8* bitcast ({ i64, [34 x i8] }* @.str.10 to i8*), %struct.UiNode* %212)
  %213 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %214 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %215 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %214)
  %216 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %215)
  %217 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %216, i32 100)
  %218 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %217, i32 100)
  %219 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %218, i32 10)
  %220 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %221 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %220)
  %222 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %221, i32 20)
  %223 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %219, %struct.UiNode* %222)
  %224 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %225 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %224)
  %226 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %225, i32 20)
  %227 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %223, %struct.UiNode* %226)
  %228 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %229 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %228)
  %230 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %229, i32 20)
  %231 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %227, %struct.UiNode* %230)
  call void @show(%struct.Ui* %213, i8* bitcast ({ i64, [36 x i8] }* @.str.11 to i8*), %struct.UiNode* %231)
  %232 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %233 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %234 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %233)
  %235 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %234)
  %236 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %235, i32 100)
  %237 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %236, i32 100)
  %238 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %237, i32 10)
  %239 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %240 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %239)
  %241 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %240, i32 20)
  %242 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %238, %struct.UiNode* %241)
  %243 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %244 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %243)
  %245 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %244, i32 20)
  %246 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %242, %struct.UiNode* %245)
  %247 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %248 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %247)
  %249 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %248, i32 20)
  %250 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %246, %struct.UiNode* %249)
  call void @show(%struct.Ui* %232, i8* bitcast ({ i64, [37 x i8] }* @.str.12 to i8*), %struct.UiNode* %250)
  %251 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %252 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %253 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %252)
  %254 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %253)
  %255 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %254, i32 100)
  %256 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %255, i32 100)
  %257 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %256, i32 10)
  %258 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %259 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %258)
  %260 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %259, i32 20)
  %261 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %257, %struct.UiNode* %260)
  %262 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %263 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %262)
  %264 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %263, i32 20)
  %265 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %261, %struct.UiNode* %264)
  %266 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %267 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %266)
  %268 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %267, i32 20)
  %269 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %265, %struct.UiNode* %268)
  call void @show(%struct.Ui* %251, i8* bitcast ({ i64, [36 x i8] }* @.str.13 to i8*), %struct.UiNode* %269)
  %270 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %271 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %272 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %271)
  %273 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %272, i32 80)
  %274 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %273, i32 100)
  %275 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %274, i32 10)
  %276 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %277 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %276)
  %278 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %277, i32 20)
  %279 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %275, %struct.UiNode* %278)
  %280 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %281 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %280)
  %282 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %281, double 0x3FF0000000000000)
  %283 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %282, double 0x0000000000000000)
  %284 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %279, %struct.UiNode* %283)
  %285 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %286 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %285)
  %287 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %286, i32 20)
  %288 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %284, %struct.UiNode* %287)
  call void @show(%struct.Ui* %270, i8* bitcast ({ i64, [30 x i8] }* @.str.14 to i8*), %struct.UiNode* %288)
  %289 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %290 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %291 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %290)
  %292 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %291)
  %293 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %292, i32 80)
  %294 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %293, i32 10)
  %295 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %294, i32 20)
  %296 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %297 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %296)
  %298 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %297, i32 20)
  %299 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %298, i32 20)
  %300 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %295, %struct.UiNode* %299)
  %301 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %302 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %301)
  %303 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %302, i32 20)
  %304 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %303, i32 20)
  %305 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %300, %struct.UiNode* %304)
  %306 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %307 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %306)
  %308 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %307, i32 20)
  %309 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %308, i32 20)
  %310 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %305, %struct.UiNode* %309)
  %311 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %312 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %311)
  %313 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %312, i32 20)
  %314 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %313, i32 20)
  %315 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %310, %struct.UiNode* %314)
  %316 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %317 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %316)
  %318 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %317, i32 20)
  %319 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %318, i32 20)
  %320 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %315, %struct.UiNode* %319)
  %321 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %322 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %321)
  %323 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %322, i32 20)
  %324 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %323, i32 20)
  %325 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %320, %struct.UiNode* %324)
  %326 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %327 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %326)
  %328 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %327, i32 20)
  %329 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %328, i32 20)
  %330 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %325, %struct.UiNode* %329)
  %331 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %332 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %331)
  %333 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %332, i32 20)
  %334 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %333, i32 20)
  %335 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %330, %struct.UiNode* %334)
  %336 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %337 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %336)
  %338 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %337, i32 20)
  %339 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %338, i32 20)
  %340 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %335, %struct.UiNode* %339)
  call void @show(%struct.Ui* %289, i8* bitcast ({ i64, [32 x i8] }* @.str.15 to i8*), %struct.UiNode* %340)
  %341 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %342 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %343 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %342)
  %344 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %343)
  %345 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %344, i32 80)
  %346 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %345, i32 10)
  %347 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %346, i32 20)
  %348 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %349 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %348)
  %350 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %349, i32 20)
  %351 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %350, i32 20)
  %352 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %351)
  %353 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %347, %struct.UiNode* %352)
  %354 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %355 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %354)
  %356 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %355, i32 20)
  %357 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %356, i32 20)
  %358 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %353, %struct.UiNode* %357)
  %359 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %360 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %359)
  %361 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %360, i32 20)
  %362 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %361, i32 20)
  %363 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %358, %struct.UiNode* %362)
  %364 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %365 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %364)
  %366 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %365, i32 20)
  %367 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %366, i32 20)
  %368 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %363, %struct.UiNode* %367)
  call void @show(%struct.Ui* %341, i8* bitcast ({ i64, [27 x i8] }* @.str.16 to i8*), %struct.UiNode* %368)
  %369 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %370 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %371 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %370)
  %372 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %371)
  %373 = call %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* %372)
  %374 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %373, i32 100)
  %375 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %374, i32 100)
  %376 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %375, i32 10)
  %377 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %376, i32 20)
  %378 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %379 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %378)
  %380 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %379, i32 20)
  %381 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %380, i32 20)
  %382 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %377, %struct.UiNode* %381)
  %383 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %384 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %383)
  %385 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %384, i32 20)
  %386 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %385, i32 20)
  %387 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %382, %struct.UiNode* %386)
  %388 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %389 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %388)
  %390 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %389, i32 20)
  %391 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %390, i32 20)
  %392 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %387, %struct.UiNode* %391)
  %393 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %394 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %393)
  %395 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %394, i32 20)
  %396 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %395, i32 20)
  %397 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %392, %struct.UiNode* %396)
  %398 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %399 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %398)
  %400 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %399, i32 20)
  %401 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %400, i32 20)
  %402 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %397, %struct.UiNode* %401)
  %403 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %404 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %403)
  %405 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %404, i32 20)
  %406 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %405, i32 20)
  %407 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %402, %struct.UiNode* %406)
  call void @show(%struct.Ui* %369, i8* bitcast ({ i64, [33 x i8] }* @.str.17 to i8*), %struct.UiNode* %407)
  %408 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %409 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %410 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %409)
  %411 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %410)
  %412 = call %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* %411)
  %413 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %412, i32 100)
  %414 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %413, i32 100)
  %415 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %414, i32 10)
  %416 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %415, i32 20)
  %417 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %418 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %417)
  %419 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %418, i32 20)
  %420 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %419, i32 20)
  %421 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %416, %struct.UiNode* %420)
  %422 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %423 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %422)
  %424 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %423, i32 20)
  %425 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %424, i32 20)
  %426 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %421, %struct.UiNode* %425)
  %427 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %428 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %427)
  %429 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %428, i32 20)
  %430 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %429, i32 20)
  %431 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %426, %struct.UiNode* %430)
  %432 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %433 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %432)
  %434 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %433, i32 20)
  %435 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %434, i32 20)
  %436 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %431, %struct.UiNode* %435)
  %437 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %438 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %437)
  %439 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %438, i32 20)
  %440 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %439, i32 20)
  %441 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %436, %struct.UiNode* %440)
  %442 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %443 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %442)
  %444 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %443, i32 20)
  %445 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %444, i32 20)
  %446 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %441, %struct.UiNode* %445)
  call void @show(%struct.Ui* %408, i8* bitcast ({ i64, [35 x i8] }* @.str.18 to i8*), %struct.UiNode* %446)
  %447 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %448 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %449 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %448)
  %450 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %449)
  %451 = call %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* %450)
  %452 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %451, i32 100)
  %453 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %452, i32 100)
  %454 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %453, i32 10)
  %455 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %454, i32 20)
  %456 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %457 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %456)
  %458 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %457, i32 20)
  %459 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %458, i32 20)
  %460 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %455, %struct.UiNode* %459)
  %461 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %462 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %461)
  %463 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %462, i32 20)
  %464 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %463, i32 20)
  %465 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %460, %struct.UiNode* %464)
  %466 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %467 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %466)
  %468 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %467, i32 20)
  %469 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %468, i32 20)
  %470 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %465, %struct.UiNode* %469)
  %471 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %472 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %471)
  %473 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %472, i32 20)
  %474 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %473, i32 20)
  %475 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %470, %struct.UiNode* %474)
  %476 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %477 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %476)
  %478 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %477, i32 20)
  %479 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %478, i32 20)
  %480 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %475, %struct.UiNode* %479)
  %481 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %482 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %481)
  %483 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %482, i32 20)
  %484 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %483, i32 20)
  %485 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %480, %struct.UiNode* %484)
  call void @show(%struct.Ui* %447, i8* bitcast ({ i64, [37 x i8] }* @.str.19 to i8*), %struct.UiNode* %485)
  %486 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %487 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %488 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %487)
  %489 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %488)
  %490 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %489)
  %491 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %490, i32 100)
  %492 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %491, i32 100)
  %493 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %492, i32 10)
  %494 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %493, i32 20)
  %495 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %496 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %495)
  %497 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %496, i32 20)
  %498 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %497, i32 20)
  %499 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %494, %struct.UiNode* %498)
  %500 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %501 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %500)
  %502 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %501, i32 20)
  %503 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %502, i32 20)
  %504 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %499, %struct.UiNode* %503)
  %505 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %506 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %505)
  %507 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %506, i32 20)
  %508 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %507, i32 20)
  %509 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %504, %struct.UiNode* %508)
  %510 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %511 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %510)
  %512 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %511, i32 20)
  %513 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %512, i32 20)
  %514 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %509, %struct.UiNode* %513)
  %515 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %516 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %515)
  %517 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %516, i32 20)
  %518 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %517, i32 20)
  %519 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %514, %struct.UiNode* %518)
  %520 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %521 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %520)
  %522 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %521, i32 20)
  %523 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %522, i32 20)
  %524 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %519, %struct.UiNode* %523)
  call void @show(%struct.Ui* %486, i8* bitcast ({ i64, [39 x i8] }* @.str.20 to i8*), %struct.UiNode* %524)
  %525 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %526 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %527 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %526)
  %528 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %527)
  %529 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %528)
  %530 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %529, i32 100)
  %531 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %530, i32 100)
  %532 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %531, i32 10)
  %533 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %532, i32 20)
  %534 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %535 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %534)
  %536 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %535, i32 20)
  %537 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %536, i32 20)
  %538 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %533, %struct.UiNode* %537)
  %539 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %540 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %539)
  %541 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %540, i32 20)
  %542 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %541, i32 20)
  %543 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %538, %struct.UiNode* %542)
  %544 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %545 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %544)
  %546 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %545, i32 20)
  %547 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %546, i32 20)
  %548 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %543, %struct.UiNode* %547)
  %549 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %550 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %549)
  %551 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %550, i32 20)
  %552 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %551, i32 20)
  %553 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %548, %struct.UiNode* %552)
  %554 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %555 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %554)
  %556 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %555, i32 20)
  %557 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %556, i32 20)
  %558 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %553, %struct.UiNode* %557)
  %559 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %560 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %559)
  %561 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %560, i32 20)
  %562 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %561, i32 20)
  %563 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %558, %struct.UiNode* %562)
  call void @show(%struct.Ui* %525, i8* bitcast ({ i64, [40 x i8] }* @.str.21 to i8*), %struct.UiNode* %563)
  %564 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %565 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %566 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %565)
  %567 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %566)
  %568 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %567)
  %569 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %568, i32 300)
  %570 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %569, i32 300)
  %571 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %570, i32 5)
  %572 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %573 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %572)
  %574 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %573, double 0x3FF0000000000000)
  %575 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %574, i32 60)
  %576 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %571, %struct.UiNode* %575)
  %577 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %578 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %577)
  %579 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %578, double 0x3FF0000000000000)
  %580 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %579, i32 60)
  %581 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %576, %struct.UiNode* %580)
  %582 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %583 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %582)
  %584 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %583, double 0x3FF0000000000000)
  %585 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %584, i32 60)
  %586 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %581, %struct.UiNode* %585)
  %587 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %588 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %587)
  %589 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %588, double 0x3FF0000000000000)
  %590 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %589, i32 60)
  %591 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %586, %struct.UiNode* %590)
  %592 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %593 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %592)
  %594 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %593, double 0x3FF0000000000000)
  %595 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %594, i32 60)
  %596 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %591, %struct.UiNode* %595)
  call void @show(%struct.Ui* %564, i8* bitcast ({ i64, [34 x i8] }* @.str.22 to i8*), %struct.UiNode* %596)
  %597 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %598 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %599 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %598)
  %600 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %599)
  %601 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %600, i32 80)
  %602 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %601, i32 10)
  %603 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %602, i32 20)
  %604 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %605 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %604)
  %606 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %605, i32 20)
  %607 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %606, i32 20)
  %608 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %603, %struct.UiNode* %607)
  %609 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %610 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %609)
  %611 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %610, i32 20)
  %612 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %611, i32 20)
  %613 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %608, %struct.UiNode* %612)
  %614 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %615 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %614)
  %616 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %615, i32 20)
  %617 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %616, i32 20)
  %618 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %613, %struct.UiNode* %617)
  %619 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %620 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %619)
  %621 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %620, i32 20)
  %622 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %621, i32 20)
  %623 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %618, %struct.UiNode* %622)
  %624 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %625 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %624)
  %626 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %625, i32 20)
  %627 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %626, i32 20)
  %628 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %623, %struct.UiNode* %627)
  %629 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %630 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %629)
  %631 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %630, i32 20)
  %632 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %631, i32 20)
  %633 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %628, %struct.UiNode* %632)
  %634 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %635 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %634)
  %636 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %635, i32 20)
  %637 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %636, i32 20)
  %638 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %633, %struct.UiNode* %637)
  %639 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %640 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %639)
  %641 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %640, i32 20)
  %642 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %641, i32 20)
  %643 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %638, %struct.UiNode* %642)
  %644 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %645 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %644)
  %646 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %645, i32 20)
  %647 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %646, i32 20)
  %648 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %643, %struct.UiNode* %647)
  call void @show(%struct.Ui* %597, i8* bitcast ({ i64, [28 x i8] }* @.str.23 to i8*), %struct.UiNode* %648)
  %649 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %650 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %651 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %650)
  %652 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %651)
  %653 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %652)
  %654 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %653, i32 100)
  %655 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %654, i32 200)
  %656 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %655, i32 10)
  %657 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %656, i32 20)
  %658 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %659 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %658)
  %660 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %659, i32 20)
  %661 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %657, %struct.UiNode* %660)
  %662 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %663 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %662)
  %664 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %663, i32 20)
  %665 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %661, %struct.UiNode* %664)
  %666 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %667 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %666)
  %668 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %667, i32 20)
  %669 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %665, %struct.UiNode* %668)
  %670 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %671 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %670)
  %672 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %671, i32 20)
  %673 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %669, %struct.UiNode* %672)
  %674 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %675 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %674)
  %676 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %675, i32 20)
  %677 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %673, %struct.UiNode* %676)
  %678 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %679 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %678)
  %680 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %679, i32 20)
  %681 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %677, %struct.UiNode* %680)
  call void @show(%struct.Ui* %649, i8* bitcast ({ i64, [28 x i8] }* @.str.24 to i8*), %struct.UiNode* %681)
  %682 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %683 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %684 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %683)
  %685 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %684)
  %686 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %685)
  %687 = call %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* %686)
  %688 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %687, i32 100)
  %689 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %688, i32 200)
  %690 = call %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* %689, i32 10)
  %691 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %690, i32 20)
  %692 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %693 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %692)
  %694 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %693, i32 20)
  %695 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %691, %struct.UiNode* %694)
  %696 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %697 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %696)
  %698 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %697, i32 20)
  %699 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %695, %struct.UiNode* %698)
  %700 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %701 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %700)
  %702 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %701, i32 20)
  %703 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %699, %struct.UiNode* %702)
  %704 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %705 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %704)
  %706 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %705, i32 20)
  %707 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %703, %struct.UiNode* %706)
  %708 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %709 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %708)
  %710 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %709, i32 20)
  %711 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %707, %struct.UiNode* %710)
  %712 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %713 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %712)
  %714 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %713, i32 20)
  %715 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %711, %struct.UiNode* %714)
  call void @show(%struct.Ui* %682, i8* bitcast ({ i64, [32 x i8] }* @.str.25 to i8*), %struct.UiNode* %715)
  %716 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %717 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %718 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %717)
  %719 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %718, i32 100)
  %720 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %719, i32 200)
  %721 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %720, i32 10)
  %722 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %723 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %722)
  %724 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %723, double 0x3FF0000000000000)
  %725 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %724, double 0x0000000000000000)
  %726 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %725, i32 2)
  %727 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %726, i32 2)
  %728 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %721, %struct.UiNode* %727)
  %729 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %730 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %729)
  %731 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %730, double 0x3FF0000000000000)
  %732 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %731, double 0x0000000000000000)
  %733 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %732, i32 10)
  %734 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %733, i32 10)
  %735 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %728, %struct.UiNode* %734)
  %736 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %737 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %736)
  %738 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %737, double 0x3FF0000000000000)
  %739 = call %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* %738, double 0x0000000000000000)
  %740 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %739, i32 15)
  %741 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %740, i32 15)
  %742 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %735, %struct.UiNode* %741)
  call void @show(%struct.Ui* %716, i8* bitcast ({ i64, [33 x i8] }* @.str.26 to i8*), %struct.UiNode* %742)
  %743 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %744 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %745 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %744)
  %746 = call %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* %745)
  %747 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %746, i32 100)
  %748 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %747, i32 10)
  %749 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %750 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %749)
  %751 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %750, i32 10)
  %752 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %748, %struct.UiNode* %751)
  %753 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %754 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %753)
  %755 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %754, i32 20)
  %756 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %752, %struct.UiNode* %755)
  %757 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %758 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %757)
  %759 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %758, i32 30)
  %760 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %756, %struct.UiNode* %759)
  call void @show(%struct.Ui* %743, i8* bitcast ({ i64, [37 x i8] }* @.str.27 to i8*), %struct.UiNode* %760)
  %761 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %762 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %763 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %762)
  %764 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %763)
  %765 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %764, i32 100)
  %766 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %765, i32 200)
  %767 = call %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* %766, i32 10)
  %768 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %769 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %768)
  %770 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %769, i32 60)
  %771 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %770, i32 2)
  %772 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %771, i32 2)
  %773 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %767, %struct.UiNode* %772)
  %774 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %775 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %774)
  %776 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %775, i32 60)
  %777 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %776, i32 10)
  %778 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %777, i32 10)
  %779 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %773, %struct.UiNode* %778)
  %780 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %781 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %780)
  %782 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %781, i32 60)
  %783 = call %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* %782, i32 15)
  %784 = call %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* %783, i32 15)
  %785 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %779, %struct.UiNode* %784)
  call void @show(%struct.Ui* %761, i8* bitcast ({ i64, [35 x i8] }* @.str.28 to i8*), %struct.UiNode* %785)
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
