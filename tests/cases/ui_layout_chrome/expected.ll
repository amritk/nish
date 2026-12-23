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
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef) #3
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
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(128) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128)) #1
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(128), i1 noundef zeroext) #1
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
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
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #1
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
