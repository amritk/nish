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

@.str.0 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"negative_left\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"negative_right\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"negative_both\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"negative_top\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"columns_max_height\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"columns_height\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"columns_differ\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"columns_text\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"HH HH HH\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"HH\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"columns_gap\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"columns_min_over_max\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"columns_padding\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"columns_reverse\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"columns_absolute\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"columns_stretched\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"basis_zero_text\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"basis_text\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"basis_grows\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"basis_over_text\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"basis_kept\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"basis_mixed\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"basis_no_least\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"basis_least\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"basis_min_width\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"basis_empty\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"basis_over_width\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"around_row_reverse\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"evenly_row_reverse\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"between_row_reverse\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"around_column_reverse\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"around_wrap_reverse\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"evenly_wrap_reverse\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"between_wrap_reverse\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"around_row\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"around_absolute\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"evenly_absolute\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"between_absolute\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"around_absolute_row\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"percent_of_nothing\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"percent_of_stretched\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"auto_margin_main\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"auto_margin_cross\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"auto_margin_absolute\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"least_over_most\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"ratio_absolute\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"ratio_absolute_insets\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"basis_row_0\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"basis_row_50\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"basis_wrap_0\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"basis_wrap_50\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"basis_wrap_reverse_0\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"basis_wrap_reverse_50\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"basis_wrap_two\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"basis_wrap_long\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"basis_wrap_text\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"basis_wrap_narrow\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"basis_row_narrow\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"auto_margin_absolute_none\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"auto_margin_absolute_left\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"auto_margin_absolute_both\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"auto_margin_absolute_top\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"auto_margin_absolute_tall\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"ratio_absolute_content\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"ratio_absolute_least\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"ratio_column_content\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"ratio_column_least\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"ratio_share_end\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"ratio_share_center\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"ratio_share_sibling\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"ratio_share_wrap\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"ratio_share_least\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"ratio_share_least_percent\00" }, align 8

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
  %4 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %3, i32 200)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 100)
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %6)
  %8 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %7)
  %9 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %8, i32 -100)
  %10 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %9)
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %11)
  %13 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %12, i32 60)
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 10)
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %10, %struct.UiNode* %14)
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %16)
  %18 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %17, i32 60)
  %19 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %18, i32 10)
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %15, %struct.UiNode* %19)
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %21)
  %23 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %22, i32 60)
  %24 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %23, i32 10)
  %25 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %20, %struct.UiNode* %24)
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %26)
  %28 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %27, i32 60)
  %29 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %28, i32 10)
  %30 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %25, %struct.UiNode* %29)
  %31 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %5, %struct.UiNode* %30)
  call void @show(%struct.Ui* %1, i8* bitcast ({ i64, [14 x i8] }* @.str.0 to i8*), %struct.UiNode* %31)
  %32 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %33 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %34 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %33)
  %35 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %34, i32 200)
  %36 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %35, i32 100)
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %37)
  %39 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %38)
  %40 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %39, i32 -100)
  %41 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %40)
  %42 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %43 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %42)
  %44 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %43, i32 60)
  %45 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %44, i32 10)
  %46 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %41, %struct.UiNode* %45)
  %47 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %48 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %47)
  %49 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %48, i32 60)
  %50 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %49, i32 10)
  %51 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %46, %struct.UiNode* %50)
  %52 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %53 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %52)
  %54 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %53, i32 60)
  %55 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %54, i32 10)
  %56 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %51, %struct.UiNode* %55)
  %57 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %58 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %57)
  %59 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %58, i32 60)
  %60 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %59, i32 10)
  %61 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %56, %struct.UiNode* %60)
  %62 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %36, %struct.UiNode* %61)
  call void @show(%struct.Ui* %32, i8* bitcast ({ i64, [15 x i8] }* @.str.1 to i8*), %struct.UiNode* %62)
  %63 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %64 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %65 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %64)
  %66 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %65, i32 200)
  %67 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %66, i32 100)
  %68 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %69 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %68)
  %70 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %69)
  %71 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %70, i32 -20)
  %72 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %71, i32 -20)
  %73 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %72, i32 10)
  %74 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %67, %struct.UiNode* %73)
  call void @show(%struct.Ui* %63, i8* bitcast ({ i64, [14 x i8] }* @.str.2 to i8*), %struct.UiNode* %74)
  %75 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %76 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %77 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %76)
  %78 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %77, i32 200)
  %79 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %78, i32 100)
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %80)
  %82 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %81)
  %83 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %82, i32 -20)
  %84 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %83, i32 -30)
  %85 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %84, i32 10)
  %86 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %79, %struct.UiNode* %85)
  call void @show(%struct.Ui* %75, i8* bitcast ({ i64, [13 x i8] }* @.str.3 to i8*), %struct.UiNode* %86)
  %87 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %88 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %89 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %88)
  %90 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %89)
  %91 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %90, i32 300)
  %92 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %93 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %92)
  %94 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %93)
  %95 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %94, i32 40)
  %96 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %97 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %96)
  %98 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %97, i32 40)
  %99 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %98, i32 20)
  %100 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %95, %struct.UiNode* %99)
  %101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %102 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %101)
  %103 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %102, i32 40)
  %104 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %103, i32 20)
  %105 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %100, %struct.UiNode* %104)
  %106 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %107 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %106)
  %108 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %107, i32 40)
  %109 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %108, i32 20)
  %110 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %105, %struct.UiNode* %109)
  %111 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %112 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %111)
  %113 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %112, i32 40)
  %114 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %113, i32 20)
  %115 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %110, %struct.UiNode* %114)
  %116 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %91, %struct.UiNode* %115)
  %117 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %118 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %117)
  %119 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %118, i32 40)
  %120 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %119, i32 20)
  %121 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %116, %struct.UiNode* %120)
  call void @show(%struct.Ui* %87, i8* bitcast ({ i64, [19 x i8] }* @.str.4 to i8*), %struct.UiNode* %121)
  %122 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %123 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %124 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %123)
  %125 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %124)
  %126 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %125, i32 300)
  %127 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %128 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %127)
  %129 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %128)
  %130 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %129, i32 40)
  %131 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %132 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %131)
  %133 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %132, i32 40)
  %134 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %133, i32 20)
  %135 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %130, %struct.UiNode* %134)
  %136 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %137 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %136)
  %138 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %137, i32 40)
  %139 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %138, i32 20)
  %140 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %135, %struct.UiNode* %139)
  %141 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %142 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %141)
  %143 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %142, i32 40)
  %144 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %143, i32 20)
  %145 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %140, %struct.UiNode* %144)
  %146 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %147 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %146)
  %148 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %147, i32 40)
  %149 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %148, i32 20)
  %150 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %145, %struct.UiNode* %149)
  %151 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %126, %struct.UiNode* %150)
  %152 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %153 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %152)
  %154 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %153, i32 40)
  %155 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %154, i32 20)
  %156 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %151, %struct.UiNode* %155)
  call void @show(%struct.Ui* %122, i8* bitcast ({ i64, [15 x i8] }* @.str.5 to i8*), %struct.UiNode* %156)
  %157 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %158 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %159 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %158)
  %160 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %159)
  %161 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %160, i32 300)
  %162 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %163 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %162)
  %164 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %163)
  %165 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %164, i32 40)
  %166 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %167 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %166)
  %168 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %167, i32 40)
  %169 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %168, i32 20)
  %170 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %165, %struct.UiNode* %169)
  %171 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %172 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %171)
  %173 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %172, i32 30)
  %174 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %173, i32 20)
  %175 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %170, %struct.UiNode* %174)
  %176 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %177 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %176)
  %178 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %177, i32 60)
  %179 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %178, i32 20)
  %180 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %175, %struct.UiNode* %179)
  %181 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %182 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %181)
  %183 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %182, i32 10)
  %184 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %183, i32 20)
  %185 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %180, %struct.UiNode* %184)
  %186 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %161, %struct.UiNode* %185)
  %187 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %188 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %187)
  %189 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %188, i32 5)
  %190 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %189, i32 20)
  %191 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %186, %struct.UiNode* %190)
  call void @show(%struct.Ui* %157, i8* bitcast ({ i64, [15 x i8] }* @.str.6 to i8*), %struct.UiNode* %191)
  %192 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %193 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %194 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %193)
  %195 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %194)
  %196 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %195, i32 300)
  %197 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %198 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %197)
  %199 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %198)
  %200 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %199, i32 40)
  %201 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %202 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %201, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %203 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %202, i32 30)
  %204 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %200, %struct.UiNode* %203)
  %205 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %206 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %205, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %207 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %206, i32 20)
  %208 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %204, %struct.UiNode* %207)
  %209 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %210 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %209)
  %211 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %210, i32 10)
  %212 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %211, i32 20)
  %213 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %208, %struct.UiNode* %212)
  %214 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %196, %struct.UiNode* %213)
  %215 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %216 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %215)
  %217 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %216, i32 5)
  %218 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %217, i32 20)
  %219 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %214, %struct.UiNode* %218)
  call void @show(%struct.Ui* %192, i8* bitcast ({ i64, [13 x i8] }* @.str.7 to i8*), %struct.UiNode* %219)
  %220 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %221 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %222 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %221)
  %223 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %222)
  %224 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %223, i32 300)
  %225 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %226 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %225)
  %227 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %226)
  %228 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %227, i32 40)
  %229 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %228, i32 4)
  %230 = call %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* %229, i32 3)
  %231 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %232 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %231)
  %233 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %232, i32 10)
  %234 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %233, i32 20)
  %235 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %230, %struct.UiNode* %234)
  %236 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %237 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %236)
  %238 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %237, i32 20)
  %239 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %238, i32 20)
  %240 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %235, %struct.UiNode* %239)
  %241 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %242 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %241)
  %243 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %242, i32 30)
  %244 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %243, i32 10)
  %245 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %240, %struct.UiNode* %244)
  %246 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %224, %struct.UiNode* %245)
  %247 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %248 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %247)
  %249 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %248, i32 5)
  %250 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %249, i32 20)
  %251 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %246, %struct.UiNode* %250)
  call void @show(%struct.Ui* %220, i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), %struct.UiNode* %251)
  %252 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %253 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %254 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %253)
  %255 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %254)
  %256 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %255, i32 300)
  %257 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %258 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %257)
  %259 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %258)
  %260 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %259, i32 40)
  %261 = call %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* %260, i32 60)
  %262 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %263 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %262)
  %264 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %263, i32 10)
  %265 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %264, i32 20)
  %266 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %261, %struct.UiNode* %265)
  %267 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %268 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %267)
  %269 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %268, i32 20)
  %270 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %269, i32 20)
  %271 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %266, %struct.UiNode* %270)
  %272 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %273 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %272)
  %274 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %273, i32 30)
  %275 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %274, i32 20)
  %276 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %271, %struct.UiNode* %275)
  %277 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %278 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %277)
  %279 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %278, i32 30)
  %280 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %279, i32 20)
  %281 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %276, %struct.UiNode* %280)
  %282 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %256, %struct.UiNode* %281)
  %283 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %284 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %283)
  %285 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %284, i32 5)
  %286 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %285, i32 20)
  %287 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %282, %struct.UiNode* %286)
  call void @show(%struct.Ui* %252, i8* bitcast ({ i64, [21 x i8] }* @.str.11 to i8*), %struct.UiNode* %287)
  %288 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %289 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %290 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %289)
  %291 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %290)
  %292 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %291, i32 300)
  %293 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %294 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %293)
  %295 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %294)
  %296 = call %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* %295, i32 40)
  %297 = call %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* %296, i32 10)
  %298 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %299 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %298)
  %300 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %299, i32 10)
  %301 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %300, i32 20)
  %302 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %297, %struct.UiNode* %301)
  %303 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %304 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %303)
  %305 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %304, i32 20)
  %306 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %305, i32 20)
  %307 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %302, %struct.UiNode* %306)
  %308 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %309 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %308)
  %310 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %309, i32 30)
  %311 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %310, i32 20)
  %312 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %307, %struct.UiNode* %311)
  %313 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %314 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %313)
  %315 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %314, i32 30)
  %316 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %315, i32 20)
  %317 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %312, %struct.UiNode* %316)
  %318 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %292, %struct.UiNode* %317)
  %319 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %320 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %319)
  %321 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %320, i32 5)
  %322 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %321, i32 20)
  %323 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %318, %struct.UiNode* %322)
  call void @show(%struct.Ui* %288, i8* bitcast ({ i64, [16 x i8] }* @.str.12 to i8*), %struct.UiNode* %323)
  %324 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %325 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %326 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %325)
  %327 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %326)
  %328 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %327, i32 300)
  %329 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %330 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %329)
  %331 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %330)
  %332 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %331, i32 40)
  %333 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %334 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %333)
  %335 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %334, i32 40)
  %336 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %335, i32 20)
  %337 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %332, %struct.UiNode* %336)
  %338 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %339 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %338)
  %340 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %339, i32 30)
  %341 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %340, i32 20)
  %342 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %337, %struct.UiNode* %341)
  %343 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %344 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %343)
  %345 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %344, i32 60)
  %346 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %345, i32 20)
  %347 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %342, %struct.UiNode* %346)
  %348 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %349 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %348)
  %350 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %349, i32 10)
  %351 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %350, i32 20)
  %352 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %347, %struct.UiNode* %351)
  %353 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %328, %struct.UiNode* %352)
  %354 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %355 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %354)
  %356 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %355, i32 5)
  %357 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %356, i32 20)
  %358 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %353, %struct.UiNode* %357)
  call void @show(%struct.Ui* %324, i8* bitcast ({ i64, [16 x i8] }* @.str.13 to i8*), %struct.UiNode* %358)
  %359 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %360 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %361 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %360)
  %362 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %361, i32 300)
  %363 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %362, i32 200)
  %364 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %365 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %364)
  %366 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %365)
  %367 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %366, i32 0)
  %368 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %367, i32 160)
  %369 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %368)
  %370 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %371 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %370)
  %372 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %371, i32 40)
  %373 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %372, i32 20)
  %374 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %369, %struct.UiNode* %373)
  %375 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %376 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %375)
  %377 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %376, i32 30)
  %378 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %377, i32 20)
  %379 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %374, %struct.UiNode* %378)
  %380 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %381 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %380)
  %382 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %381, i32 60)
  %383 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %382, i32 20)
  %384 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %379, %struct.UiNode* %383)
  %385 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %386 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %385)
  %387 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %386, i32 10)
  %388 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %387, i32 20)
  %389 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %384, %struct.UiNode* %388)
  %390 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %363, %struct.UiNode* %389)
  call void @show(%struct.Ui* %359, i8* bitcast ({ i64, [17 x i8] }* @.str.14 to i8*), %struct.UiNode* %390)
  %391 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %392 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %393 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %392)
  %394 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %393, i32 300)
  %395 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %394, i32 40)
  %396 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %397 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %396)
  %398 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %397)
  %399 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %400 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %399)
  %401 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %400, i32 40)
  %402 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %401, i32 20)
  %403 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %398, %struct.UiNode* %402)
  %404 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %405 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %404)
  %406 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %405, i32 30)
  %407 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %406, i32 20)
  %408 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %403, %struct.UiNode* %407)
  %409 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %410 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %409)
  %411 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %410, i32 60)
  %412 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %411, i32 20)
  %413 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %408, %struct.UiNode* %412)
  %414 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %415 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %414)
  %416 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %415, i32 10)
  %417 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %416, i32 20)
  %418 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %413, %struct.UiNode* %417)
  %419 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %395, %struct.UiNode* %418)
  %420 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %421 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %420)
  %422 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %421, i32 5)
  %423 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %422, i32 20)
  %424 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %419, %struct.UiNode* %423)
  call void @show(%struct.Ui* %391, i8* bitcast ({ i64, [18 x i8] }* @.str.15 to i8*), %struct.UiNode* %424)
  %425 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %426 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %427 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %426)
  %428 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %427, i32 300)
  %429 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %430 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %429)
  %431 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %432 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %431, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %433 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %432, i32 0)
  %434 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %430, %struct.UiNode* %433)
  %435 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %428, %struct.UiNode* %434)
  call void @show(%struct.Ui* %425, i8* bitcast ({ i64, [16 x i8] }* @.str.16 to i8*), %struct.UiNode* %435)
  %436 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %437 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %438 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %437)
  %439 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %438, i32 300)
  %440 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %441 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %440)
  %442 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %443 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %442, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %444 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %443, i32 50)
  %445 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %441, %struct.UiNode* %444)
  %446 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %439, %struct.UiNode* %445)
  call void @show(%struct.Ui* %436, i8* bitcast ({ i64, [11 x i8] }* @.str.17 to i8*), %struct.UiNode* %446)
  %447 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %448 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %449 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %448)
  %450 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %449, i32 300)
  %451 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %452 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %451)
  %453 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %454 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %453, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %455 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %454, i32 30)
  %456 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %455, double 0x3FF0000000000000)
  %457 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %452, %struct.UiNode* %456)
  %458 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %450, %struct.UiNode* %457)
  call void @show(%struct.Ui* %447, i8* bitcast ({ i64, [12 x i8] }* @.str.18 to i8*), %struct.UiNode* %458)
  %459 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %460 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %461 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %460)
  %462 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %461, i32 300)
  %463 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %464 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %463)
  %465 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %466 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %465, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %467 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %466, i32 90)
  %468 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %467, double 0x3FF0000000000000)
  %469 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %464, %struct.UiNode* %468)
  %470 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %462, %struct.UiNode* %469)
  call void @show(%struct.Ui* %459, i8* bitcast ({ i64, [16 x i8] }* @.str.19 to i8*), %struct.UiNode* %470)
  %471 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %472 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %473 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %472)
  %474 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %473, i32 300)
  %475 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %476 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %475)
  %477 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %478 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %477, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %479 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %478, i32 90)
  %480 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %479, double 0x0000000000000000)
  %481 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %476, %struct.UiNode* %480)
  %482 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %474, %struct.UiNode* %481)
  call void @show(%struct.Ui* %471, i8* bitcast ({ i64, [11 x i8] }* @.str.20 to i8*), %struct.UiNode* %482)
  %483 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %484 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %485 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %484)
  %486 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %485, i32 300)
  %487 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %488 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %487)
  %489 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %490 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %489)
  %491 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %490, i32 100)
  %492 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %491, i32 20)
  %493 = call %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* %492, double 0x3FF0000000000000)
  %494 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %488, %struct.UiNode* %493)
  %495 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %496 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %495)
  %497 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %496, i32 30)
  %498 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %497, i32 0)
  %499 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %498, double 0x0000000000000000)
  %500 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %494, %struct.UiNode* %499)
  %501 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %502 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %501)
  %503 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %502, i32 70)
  %504 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %500, %struct.UiNode* %503)
  %505 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %486, %struct.UiNode* %504)
  call void @show(%struct.Ui* %483, i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), %struct.UiNode* %505)
  %506 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %507 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %508 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %507)
  %509 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %508, i32 300)
  %510 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %511 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %510)
  %512 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %513 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %512)
  %514 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %513, i32 10)
  %515 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %514, i32 0)
  %516 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %517 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %516)
  %518 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %517, i32 50)
  %519 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %515, %struct.UiNode* %518)
  %520 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %511, %struct.UiNode* %519)
  %521 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %509, %struct.UiNode* %520)
  call void @show(%struct.Ui* %506, i8* bitcast ({ i64, [15 x i8] }* @.str.22 to i8*), %struct.UiNode* %521)
  %522 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %523 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %524 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %523)
  %525 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %524, i32 300)
  %526 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %527 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %526)
  %528 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %529 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %528)
  %530 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %529, i32 10)
  %531 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %532 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %531)
  %533 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %532, i32 50)
  %534 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %530, %struct.UiNode* %533)
  %535 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %527, %struct.UiNode* %534)
  %536 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %525, %struct.UiNode* %535)
  call void @show(%struct.Ui* %522, i8* bitcast ({ i64, [12 x i8] }* @.str.23 to i8*), %struct.UiNode* %536)
  %537 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %538 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %539 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %538)
  %540 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %539, i32 300)
  %541 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %542 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %541)
  %543 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %544 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %543)
  %545 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %544, i32 60)
  %546 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %545, i32 10)
  %547 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %542, %struct.UiNode* %546)
  %548 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %540, %struct.UiNode* %547)
  call void @show(%struct.Ui* %537, i8* bitcast ({ i64, [16 x i8] }* @.str.24 to i8*), %struct.UiNode* %548)
  %549 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %550 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %551 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %550)
  %552 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %551, i32 300)
  %553 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %554 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %553)
  %555 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %556 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %555)
  %557 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %556, i32 200)
  %558 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %557, double 0x0000000000000000)
  %559 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %558, i32 10)
  %560 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %554, %struct.UiNode* %559)
  %561 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %552, %struct.UiNode* %560)
  call void @show(%struct.Ui* %549, i8* bitcast ({ i64, [12 x i8] }* @.str.25 to i8*), %struct.UiNode* %561)
  %562 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %563 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %564 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %563)
  %565 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %564, i32 300)
  %566 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %567 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %566)
  %568 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %569 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %568)
  %570 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %569, i32 300)
  %571 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %570, i32 0)
  %572 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %567, %struct.UiNode* %571)
  %573 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %565, %struct.UiNode* %572)
  call void @show(%struct.Ui* %562, i8* bitcast ({ i64, [17 x i8] }* @.str.26 to i8*), %struct.UiNode* %573)
  %574 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %575 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %576 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %575)
  %577 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %576)
  %578 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %577)
  %579 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %578, i32 100)
  %580 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %581 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %580)
  %582 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %581, i32 150)
  %583 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %582, double 0x0000000000000000)
  %584 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %583, i32 10)
  %585 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %579, %struct.UiNode* %584)
  call void @show(%struct.Ui* %574, i8* bitcast ({ i64, [19 x i8] }* @.str.27 to i8*), %struct.UiNode* %585)
  %586 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %587 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %588 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %587)
  %589 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %588)
  %590 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %589)
  %591 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %590, i32 100)
  %592 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %593 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %592)
  %594 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %593, i32 150)
  %595 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %594, double 0x0000000000000000)
  %596 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %595, i32 10)
  %597 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %591, %struct.UiNode* %596)
  call void @show(%struct.Ui* %586, i8* bitcast ({ i64, [19 x i8] }* @.str.28 to i8*), %struct.UiNode* %597)
  %598 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %599 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %600 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %599)
  %601 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %600)
  %602 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %601)
  %603 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %602, i32 100)
  %604 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %605 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %604)
  %606 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %605, i32 150)
  %607 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %606, double 0x0000000000000000)
  %608 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %607, i32 10)
  %609 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %603, %struct.UiNode* %608)
  call void @show(%struct.Ui* %598, i8* bitcast ({ i64, [20 x i8] }* @.str.29 to i8*), %struct.UiNode* %609)
  %610 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %611 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %612 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %611)
  %613 = call %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* %612)
  %614 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %613)
  %615 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %614, i32 100)
  %616 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %617 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %616)
  %618 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %617, i32 15)
  %619 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %618, double 0x0000000000000000)
  %620 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %619, i32 150)
  %621 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %615, %struct.UiNode* %620)
  call void @show(%struct.Ui* %610, i8* bitcast ({ i64, [22 x i8] }* @.str.30 to i8*), %struct.UiNode* %621)
  %622 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %623 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %624 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %623)
  %625 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %624)
  %626 = call %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* %625)
  %627 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %626, i32 20)
  %628 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %629 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %628)
  %630 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %629, i32 50)
  %631 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %630, i32 50)
  %632 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %627, %struct.UiNode* %631)
  call void @show(%struct.Ui* %622, i8* bitcast ({ i64, [20 x i8] }* @.str.31 to i8*), %struct.UiNode* %632)
  %633 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %634 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %635 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %634)
  %636 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %635)
  %637 = call %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* %636)
  %638 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %637, i32 20)
  %639 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %640 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %639)
  %641 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %640, i32 50)
  %642 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %641, i32 50)
  %643 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %638, %struct.UiNode* %642)
  call void @show(%struct.Ui* %633, i8* bitcast ({ i64, [20 x i8] }* @.str.32 to i8*), %struct.UiNode* %643)
  %644 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %645 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %646 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %645)
  %647 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %646)
  %648 = call %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* %647)
  %649 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %648, i32 20)
  %650 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %651 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %650)
  %652 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %651, i32 50)
  %653 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %652, i32 50)
  %654 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %649, %struct.UiNode* %653)
  call void @show(%struct.Ui* %644, i8* bitcast ({ i64, [21 x i8] }* @.str.33 to i8*), %struct.UiNode* %654)
  %655 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %656 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %657 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %656)
  %658 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %657)
  %659 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %658, i32 100)
  %660 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %661 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %660)
  %662 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %661, i32 150)
  %663 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %662, double 0x0000000000000000)
  %664 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %663, i32 10)
  %665 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %659, %struct.UiNode* %664)
  call void @show(%struct.Ui* %655, i8* bitcast ({ i64, [11 x i8] }* @.str.34 to i8*), %struct.UiNode* %665)
  %666 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %667 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %668 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %667)
  %669 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %668)
  %670 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %669)
  %671 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %670, i32 100)
  %672 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %671, i32 20)
  %673 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %674 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %673)
  %675 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %674)
  %676 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %675, i32 150)
  %677 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %676, i32 10)
  %678 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %672, %struct.UiNode* %677)
  call void @show(%struct.Ui* %666, i8* bitcast ({ i64, [16 x i8] }* @.str.35 to i8*), %struct.UiNode* %678)
  %679 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %680 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %681 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %680)
  %682 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %681)
  %683 = call %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* %682)
  %684 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %683, i32 100)
  %685 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %684, i32 20)
  %686 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %687 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %686)
  %688 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %687)
  %689 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %688, i32 150)
  %690 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %689, i32 10)
  %691 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %685, %struct.UiNode* %690)
  call void @show(%struct.Ui* %679, i8* bitcast ({ i64, [16 x i8] }* @.str.36 to i8*), %struct.UiNode* %691)
  %692 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %693 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %694 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %693)
  %695 = call %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* %694)
  %696 = call %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* %695)
  %697 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %696, i32 100)
  %698 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %697, i32 20)
  %699 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %700 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %699)
  %701 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %700)
  %702 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %701, i32 150)
  %703 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %702, i32 10)
  %704 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %698, %struct.UiNode* %703)
  call void @show(%struct.Ui* %692, i8* bitcast ({ i64, [17 x i8] }* @.str.37 to i8*), %struct.UiNode* %704)
  %705 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %706 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %707 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %706)
  %708 = call %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* %707)
  %709 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %708, i32 100)
  %710 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %709, i32 20)
  %711 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %712 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %711)
  %713 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %712)
  %714 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %713, i32 150)
  %715 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %714, i32 10)
  %716 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %710, %struct.UiNode* %715)
  call void @show(%struct.Ui* %705, i8* bitcast ({ i64, [20 x i8] }* @.str.38 to i8*), %struct.UiNode* %716)
  %717 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %718 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %719 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %718)
  %720 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %719)
  %721 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %720, i32 100)
  %722 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %723 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %722)
  %724 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %725 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %724)
  %726 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %725, i32 10)
  %727 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %726, double 0x4049000000000000)
  %728 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %729 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %728)
  %730 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %729, i32 4)
  %731 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %730, i32 8)
  %732 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %727, %struct.UiNode* %731)
  %733 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %723, %struct.UiNode* %732)
  %734 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %735 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %734)
  %736 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %735, i32 10)
  %737 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %736, i32 30)
  %738 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %733, %struct.UiNode* %737)
  %739 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %721, %struct.UiNode* %738)
  call void @show(%struct.Ui* %717, i8* bitcast ({ i64, [19 x i8] }* @.str.39 to i8*), %struct.UiNode* %739)
  %740 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %741 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %742 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %741)
  %743 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %742, i32 100)
  %744 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %745 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %744)
  %746 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %747 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %746)
  %748 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %747, i32 10)
  %749 = call %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* %748, double 0x4049000000000000)
  %750 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %751 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %750)
  %752 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %751, i32 4)
  %753 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %752, i32 8)
  %754 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %749, %struct.UiNode* %753)
  %755 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %745, %struct.UiNode* %754)
  %756 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %757 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %756)
  %758 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %757, i32 10)
  %759 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %758, i32 30)
  %760 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %755, %struct.UiNode* %759)
  %761 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %743, %struct.UiNode* %760)
  call void @show(%struct.Ui* %740, i8* bitcast ({ i64, [21 x i8] }* @.str.40 to i8*), %struct.UiNode* %761)
  %762 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %763 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %764 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %763)
  %765 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %764, i32 50)
  %766 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %765, i32 20)
  %767 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %768 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %767)
  %769 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %768, i32 100)
  %770 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %769, double 0x0000000000000000)
  %771 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %770, i32 10)
  %772 = call %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* %771)
  %773 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %766, %struct.UiNode* %772)
  call void @show(%struct.Ui* %762, i8* bitcast ({ i64, [17 x i8] }* @.str.41 to i8*), %struct.UiNode* %773)
  %774 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %775 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %776 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %775)
  %777 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %776, i32 50)
  %778 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %777, i32 20)
  %779 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %780 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %779)
  %781 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %780, i32 10)
  %782 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %781, i32 50)
  %783 = call %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* %782)
  %784 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %778, %struct.UiNode* %783)
  call void @show(%struct.Ui* %774, i8* bitcast ({ i64, [18 x i8] }* @.str.42 to i8*), %struct.UiNode* %784)
  %785 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %786 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %787 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %786)
  %788 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %787, i32 100)
  %789 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %788, i32 100)
  %790 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %791 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %790)
  %792 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %791)
  %793 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %792, i32 0)
  %794 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %793, i32 0)
  %795 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %794, i32 0)
  %796 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %795, i32 0)
  %797 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %796, i32 20)
  %798 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %797, i32 20)
  %799 = call %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* %798)
  %800 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %789, %struct.UiNode* %799)
  call void @show(%struct.Ui* %785, i8* bitcast ({ i64, [21 x i8] }* @.str.43 to i8*), %struct.UiNode* %800)
  %801 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %802 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %803 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %802)
  %804 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %803, i32 10)
  %805 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %806 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %805)
  %807 = call %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* %806, i32 30)
  %808 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %809 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %808)
  %810 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %809, i32 80)
  %811 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %810, double 0x0000000000000000)
  %812 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %811, i32 10)
  %813 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %807, %struct.UiNode* %812)
  %814 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %804, %struct.UiNode* %813)
  call void @show(%struct.Ui* %801, i8* bitcast ({ i64, [16 x i8] }* @.str.44 to i8*), %struct.UiNode* %814)
  %815 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %816 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %817 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %816)
  %818 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %817, i32 100)
  %819 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %818, i32 100)
  %820 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %821 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %820)
  %822 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %821)
  %823 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %822, i32 10)
  %824 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %823, i32 40)
  %825 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %824, double 0x4000000000000000)
  %826 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %819, %struct.UiNode* %825)
  call void @show(%struct.Ui* %815, i8* bitcast ({ i64, [15 x i8] }* @.str.45 to i8*), %struct.UiNode* %826)
  %827 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %828 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %829 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %828)
  %830 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %829, i32 100)
  %831 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %830, i32 100)
  %832 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %833 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %832)
  %834 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %833)
  %835 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %834, i32 10)
  %836 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %835, i32 10)
  %837 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %836, double 0x3FE0000000000000)
  %838 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %831, %struct.UiNode* %837)
  call void @show(%struct.Ui* %827, i8* bitcast ({ i64, [22 x i8] }* @.str.46 to i8*), %struct.UiNode* %838)
  %839 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %840 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %841 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %840)
  %842 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %841)
  %843 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %842)
  %844 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %843, i32 300)
  %845 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %846 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %845)
  %847 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %846)
  %848 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %849 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %848)
  %850 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %849, i32 0)
  %851 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %850, i32 100)
  %852 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %851, i32 10)
  %853 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %847, %struct.UiNode* %852)
  %854 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %844, %struct.UiNode* %853)
  call void @show(%struct.Ui* %839, i8* bitcast ({ i64, [12 x i8] }* @.str.47 to i8*), %struct.UiNode* %854)
  %855 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %856 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %857 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %856)
  %858 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %857)
  %859 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %858)
  %860 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %859, i32 300)
  %861 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %862 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %861)
  %863 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %862)
  %864 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %865 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %864)
  %866 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %865, i32 50)
  %867 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %866, i32 100)
  %868 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %867, i32 10)
  %869 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %863, %struct.UiNode* %868)
  %870 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %860, %struct.UiNode* %869)
  call void @show(%struct.Ui* %855, i8* bitcast ({ i64, [13 x i8] }* @.str.48 to i8*), %struct.UiNode* %870)
  %871 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %872 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %873 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %872)
  %874 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %873)
  %875 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %874)
  %876 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %875, i32 300)
  %877 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %878 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %877)
  %879 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %878)
  %880 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %879)
  %881 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %882 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %881)
  %883 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %882, i32 0)
  %884 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %883, i32 100)
  %885 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %884, i32 10)
  %886 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %880, %struct.UiNode* %885)
  %887 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %876, %struct.UiNode* %886)
  call void @show(%struct.Ui* %871, i8* bitcast ({ i64, [13 x i8] }* @.str.49 to i8*), %struct.UiNode* %887)
  %888 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %889 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %890 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %889)
  %891 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %890)
  %892 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %891)
  %893 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %892, i32 300)
  %894 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %895 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %894)
  %896 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %895)
  %897 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %896)
  %898 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %899 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %898)
  %900 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %899, i32 50)
  %901 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %900, i32 100)
  %902 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %901, i32 10)
  %903 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %897, %struct.UiNode* %902)
  %904 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %893, %struct.UiNode* %903)
  call void @show(%struct.Ui* %888, i8* bitcast ({ i64, [14 x i8] }* @.str.50 to i8*), %struct.UiNode* %904)
  %905 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %906 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %907 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %906)
  %908 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %907)
  %909 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %908)
  %910 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %909, i32 300)
  %911 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %912 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %911)
  %913 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %912)
  %914 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %913)
  %915 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %916 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %915)
  %917 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %916, i32 0)
  %918 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %917, i32 100)
  %919 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %918, i32 10)
  %920 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %914, %struct.UiNode* %919)
  %921 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %910, %struct.UiNode* %920)
  call void @show(%struct.Ui* %905, i8* bitcast ({ i64, [21 x i8] }* @.str.51 to i8*), %struct.UiNode* %921)
  %922 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %923 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %924 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %923)
  %925 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %924)
  %926 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %925)
  %927 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %926, i32 300)
  %928 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %929 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %928)
  %930 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %929)
  %931 = call %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* %930)
  %932 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %933 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %932)
  %934 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %933, i32 50)
  %935 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %934, i32 100)
  %936 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %935, i32 10)
  %937 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %931, %struct.UiNode* %936)
  %938 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %927, %struct.UiNode* %937)
  call void @show(%struct.Ui* %922, i8* bitcast ({ i64, [22 x i8] }* @.str.52 to i8*), %struct.UiNode* %938)
  %939 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %940 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %941 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %940)
  %942 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %941)
  %943 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %942)
  %944 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %943, i32 300)
  %945 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %946 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %945)
  %947 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %946)
  %948 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %947)
  %949 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %950 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %949)
  %951 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %950, i32 0)
  %952 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %951, i32 100)
  %953 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %952, i32 10)
  %954 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %948, %struct.UiNode* %953)
  %955 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %956 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %955)
  %957 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %956, i32 30)
  %958 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %957, i32 10)
  %959 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %954, %struct.UiNode* %958)
  %960 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %944, %struct.UiNode* %959)
  call void @show(%struct.Ui* %939, i8* bitcast ({ i64, [15 x i8] }* @.str.53 to i8*), %struct.UiNode* %960)
  %961 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %962 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %963 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %962)
  %964 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %963)
  %965 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %964)
  %966 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %965, i32 300)
  %967 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %968 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %967)
  %969 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %968)
  %970 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %969)
  %971 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %972 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %971)
  %973 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %972, i32 150)
  %974 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %973, i32 100)
  %975 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %974, i32 10)
  %976 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %970, %struct.UiNode* %975)
  %977 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %978 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %977)
  %979 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %978, i32 30)
  %980 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %979, i32 10)
  %981 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %976, %struct.UiNode* %980)
  %982 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %966, %struct.UiNode* %981)
  call void @show(%struct.Ui* %961, i8* bitcast ({ i64, [16 x i8] }* @.str.54 to i8*), %struct.UiNode* %982)
  %983 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %984 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %985 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %984)
  %986 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %985)
  %987 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %986)
  %988 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %987, i32 300)
  %989 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %990 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %989)
  %991 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %990)
  %992 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %991)
  %993 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %994 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %993, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  %995 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %994, i32 0)
  %996 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %992, %struct.UiNode* %995)
  %997 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %988, %struct.UiNode* %996)
  call void @show(%struct.Ui* %983, i8* bitcast ({ i64, [16 x i8] }* @.str.55 to i8*), %struct.UiNode* %997)
  %998 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %999 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1000 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %999)
  %1001 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1000)
  %1002 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1001)
  %1003 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1002, i32 20)
  %1004 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1005 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1004)
  %1006 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1005)
  %1007 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1006)
  %1008 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1009 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1008)
  %1010 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %1009, i32 0)
  %1011 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1010, i32 100)
  %1012 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1011, i32 10)
  %1013 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1007, %struct.UiNode* %1012)
  %1014 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1015 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1014)
  %1016 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1015, i32 30)
  %1017 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1016, i32 10)
  %1018 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1013, %struct.UiNode* %1017)
  %1019 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1003, %struct.UiNode* %1018)
  call void @show(%struct.Ui* %998, i8* bitcast ({ i64, [18 x i8] }* @.str.56 to i8*), %struct.UiNode* %1019)
  %1020 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1021 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1022 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1021)
  %1023 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1022)
  %1024 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1023)
  %1025 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1024, i32 20)
  %1026 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1027 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1026)
  %1028 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1027)
  %1029 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1030 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1029)
  %1031 = call %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* %1030, i32 0)
  %1032 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1031, i32 100)
  %1033 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1032, i32 10)
  %1034 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1028, %struct.UiNode* %1033)
  %1035 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1036 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1035)
  %1037 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1036, i32 30)
  %1038 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1037, i32 10)
  %1039 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1034, %struct.UiNode* %1038)
  %1040 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1025, %struct.UiNode* %1039)
  call void @show(%struct.Ui* %1020, i8* bitcast ({ i64, [17 x i8] }* @.str.57 to i8*), %struct.UiNode* %1040)
  %1041 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1042 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1043 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1042)
  %1044 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1043)
  %1045 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1044, i32 100)
  %1046 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1045, i32 0)
  %1047 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1048 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1047)
  %1049 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %1048)
  %1050 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %1049, i32 150)
  %1051 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %1050, i32 30)
  %1052 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1051, i32 10)
  %1053 = call %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* %1052)
  %1054 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1046, %struct.UiNode* %1053)
  call void @show(%struct.Ui* %1041, i8* bitcast ({ i64, [26 x i8] }* @.str.58 to i8*), %struct.UiNode* %1054)
  %1055 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1056 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1057 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1056)
  %1058 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1057)
  %1059 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1058, i32 100)
  %1060 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1059, i32 100)
  %1061 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1062 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1061)
  %1063 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %1062)
  %1064 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %1063, i32 30)
  %1065 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %1064, i32 30)
  %1066 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1065, i32 150)
  %1067 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1066, i32 10)
  %1068 = call %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* %1067)
  %1069 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1060, %struct.UiNode* %1068)
  call void @show(%struct.Ui* %1055, i8* bitcast ({ i64, [26 x i8] }* @.str.59 to i8*), %struct.UiNode* %1069)
  %1070 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1071 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1072 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1071)
  %1073 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1072)
  %1074 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1073, i32 100)
  %1075 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1074, i32 100)
  %1076 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1077 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1076)
  %1078 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %1077)
  %1079 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %1078, i32 30)
  %1080 = call %struct.UiNode* @nish.UiNode.right(%struct.UiNode* %1079, i32 30)
  %1081 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1080, i32 150)
  %1082 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1081, i32 10)
  %1083 = call %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* %1082)
  %1084 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1075, %struct.UiNode* %1083)
  call void @show(%struct.Ui* %1070, i8* bitcast ({ i64, [26 x i8] }* @.str.60 to i8*), %struct.UiNode* %1084)
  %1085 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1086 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1087 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1086)
  %1088 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1087)
  %1089 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1088, i32 100)
  %1090 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1089, i32 100)
  %1091 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1092 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1091)
  %1093 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %1092)
  %1094 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %1093, i32 30)
  %1095 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %1094, i32 30)
  %1096 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1095, i32 10)
  %1097 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1096, i32 150)
  %1098 = call %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* %1097)
  %1099 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1090, %struct.UiNode* %1098)
  call void @show(%struct.Ui* %1085, i8* bitcast ({ i64, [25 x i8] }* @.str.61 to i8*), %struct.UiNode* %1099)
  %1100 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1101 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1102 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1101)
  %1103 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1102)
  %1104 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1103, i32 100)
  %1105 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1104, i32 100)
  %1106 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1107 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1106)
  %1108 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %1107)
  %1109 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %1108, i32 30)
  %1110 = call %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* %1109, i32 30)
  %1111 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1110, i32 10)
  %1112 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1111, i32 150)
  %1113 = call %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* %1112)
  %1114 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1105, %struct.UiNode* %1113)
  call void @show(%struct.Ui* %1100, i8* bitcast ({ i64, [26 x i8] }* @.str.62 to i8*), %struct.UiNode* %1114)
  %1115 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1116 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1117 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1116)
  %1118 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1117)
  %1119 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1118, i32 100)
  %1120 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1119, i32 100)
  %1121 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1122 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1121)
  %1123 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %1122)
  %1124 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1123, double 0x4000000000000000)
  %1125 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1124, i32 10)
  %1126 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1127 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1126)
  %1128 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1127, i32 30)
  %1129 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1128, i32 5)
  %1130 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1125, %struct.UiNode* %1129)
  %1131 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1120, %struct.UiNode* %1130)
  call void @show(%struct.Ui* %1115, i8* bitcast ({ i64, [23 x i8] }* @.str.63 to i8*), %struct.UiNode* %1131)
  %1132 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1133 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1134 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1133)
  %1135 = call %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* %1134)
  %1136 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1135, i32 100)
  %1137 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1136, i32 100)
  %1138 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1139 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1138)
  %1140 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %1139)
  %1141 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1140, double 0x4000000000000000)
  %1142 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1141, i32 10)
  %1143 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %1142, i32 5)
  %1144 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1145 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1144)
  %1146 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1145, i32 30)
  %1147 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1146, i32 5)
  %1148 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1143, %struct.UiNode* %1147)
  %1149 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1137, %struct.UiNode* %1148)
  call void @show(%struct.Ui* %1132, i8* bitcast ({ i64, [21 x i8] }* @.str.64 to i8*), %struct.UiNode* %1149)
  %1150 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1151 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1152 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1151)
  %1153 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1152)
  %1154 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1153, i32 100)
  %1155 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1154, i32 100)
  %1156 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1157 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1156)
  %1158 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1157, double 0x4000000000000000)
  %1159 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1158, i32 10)
  %1160 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1161 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1160)
  %1162 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1161, i32 30)
  %1163 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1162, i32 5)
  %1164 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1159, %struct.UiNode* %1163)
  %1165 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1155, %struct.UiNode* %1164)
  call void @show(%struct.Ui* %1150, i8* bitcast ({ i64, [21 x i8] }* @.str.65 to i8*), %struct.UiNode* %1165)
  %1166 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1167 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1168 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1167)
  %1169 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1168)
  %1170 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1169, i32 100)
  %1171 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1170, i32 100)
  %1172 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1173 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1172)
  %1174 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1173, double 0x4000000000000000)
  %1175 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1174, i32 10)
  %1176 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %1175, i32 5)
  %1177 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1178 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1177)
  %1179 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1178, i32 30)
  %1180 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1179, i32 5)
  %1181 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1176, %struct.UiNode* %1180)
  %1182 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1171, %struct.UiNode* %1181)
  call void @show(%struct.Ui* %1166, i8* bitcast ({ i64, [19 x i8] }* @.str.66 to i8*), %struct.UiNode* %1182)
  %1183 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1184 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1185 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1184)
  %1186 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1185)
  %1187 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1186, i32 100)
  %1188 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1189 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1188)
  %1190 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %1189)
  %1191 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1192 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1191)
  %1193 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1192, double 0x4000000000000000)
  %1194 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1193, i32 10)
  %1195 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1196 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1195)
  %1197 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1196, i32 30)
  %1198 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1197, i32 5)
  %1199 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1194, %struct.UiNode* %1198)
  %1200 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1190, %struct.UiNode* %1199)
  %1201 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1187, %struct.UiNode* %1200)
  call void @show(%struct.Ui* %1183, i8* bitcast ({ i64, [16 x i8] }* @.str.67 to i8*), %struct.UiNode* %1201)
  %1202 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1203 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1204 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1203)
  %1205 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1204)
  %1206 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1205, i32 100)
  %1207 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1208 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1207)
  %1209 = call %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* %1208)
  %1210 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1211 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1210)
  %1212 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1211, double 0x4000000000000000)
  %1213 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1212, i32 10)
  %1214 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1215 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1214)
  %1216 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1215, i32 30)
  %1217 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1216, i32 5)
  %1218 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1213, %struct.UiNode* %1217)
  %1219 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1209, %struct.UiNode* %1218)
  %1220 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1206, %struct.UiNode* %1219)
  call void @show(%struct.Ui* %1202, i8* bitcast ({ i64, [19 x i8] }* @.str.68 to i8*), %struct.UiNode* %1220)
  %1221 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1222 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1223 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1222)
  %1224 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1223)
  %1225 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1224, i32 100)
  %1226 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1227 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1226)
  %1228 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1227)
  %1229 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1230 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1229)
  %1231 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1230, double 0x4000000000000000)
  %1232 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1231, i32 10)
  %1233 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1234 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1233)
  %1235 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1234, i32 30)
  %1236 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1235, i32 5)
  %1237 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1232, %struct.UiNode* %1236)
  %1238 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1228, %struct.UiNode* %1237)
  %1239 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1225, %struct.UiNode* %1238)
  %1240 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1241 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1240)
  %1242 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1241, i32 10)
  %1243 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1242, i32 10)
  %1244 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1239, %struct.UiNode* %1243)
  call void @show(%struct.Ui* %1221, i8* bitcast ({ i64, [20 x i8] }* @.str.69 to i8*), %struct.UiNode* %1244)
  %1245 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1246 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1247 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1246)
  %1248 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1247)
  %1249 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1248, i32 100)
  %1250 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1251 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1250)
  %1252 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %1251)
  %1253 = call %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* %1252)
  %1254 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1255 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1254)
  %1256 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1255, double 0x4000000000000000)
  %1257 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1256, i32 10)
  %1258 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1259 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1258)
  %1260 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1259, i32 30)
  %1261 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1260, i32 5)
  %1262 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1257, %struct.UiNode* %1261)
  %1263 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1253, %struct.UiNode* %1262)
  %1264 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1249, %struct.UiNode* %1263)
  call void @show(%struct.Ui* %1245, i8* bitcast ({ i64, [17 x i8] }* @.str.70 to i8*), %struct.UiNode* %1264)
  %1265 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1266 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1267 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1266)
  %1268 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1267)
  %1269 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1268, i32 100)
  %1270 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1271 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1270)
  %1272 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %1271)
  %1273 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1274 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1273)
  %1275 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1274, double 0x4000000000000000)
  %1276 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1275, i32 10)
  %1277 = call %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* %1276, i32 5)
  %1278 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1279 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1278)
  %1280 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1279, i32 30)
  %1281 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1280, i32 5)
  %1282 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1277, %struct.UiNode* %1281)
  %1283 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1272, %struct.UiNode* %1282)
  %1284 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1269, %struct.UiNode* %1283)
  call void @show(%struct.Ui* %1265, i8* bitcast ({ i64, [18 x i8] }* @.str.71 to i8*), %struct.UiNode* %1284)
  %1285 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1286 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1287 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1286)
  %1288 = call %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* %1287)
  %1289 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1288, i32 100)
  %1290 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1291 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %1290)
  %1292 = call %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* %1291)
  %1293 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1294 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1293)
  %1295 = call %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* %1294, double 0x4000000000000000)
  %1296 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1295, i32 10)
  %1297 = call %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* %1296, double 0x4049000000000000)
  %1298 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %1299 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %1298)
  %1300 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %1299, i32 30)
  %1301 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %1300, i32 5)
  %1302 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1297, %struct.UiNode* %1301)
  %1303 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1292, %struct.UiNode* %1302)
  %1304 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1289, %struct.UiNode* %1303)
  call void @show(%struct.Ui* %1285, i8* bitcast ({ i64, [26 x i8] }* @.str.72 to i8*), %struct.UiNode* %1304)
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
