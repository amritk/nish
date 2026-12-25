// Boxes sized by the text in them.
//
// Fixtures from Taffy at 6552ae5 (https://github.com/DioxusLabs/taffy). Copyright
// (c) 2018 Visly Inc., (c) 2026 Taffy Authors. Used under the MIT License; see
// tests/cases/LICENSE-taffy.
//
// Each tree is upstream's `test_fixtures/flex/<name>.html` in builder calls, and
// expected.out holds the boxes upstream measured in Chrome, not what Nish answered:
// x, y, width and height of every node in document order, from its parent's corner.
import { fixtures, show } from '../ui_layout_align/fixtures'

export const main = (): i32 => {
  const ui = fixtures()
  show(
    ui,
    'intrinsic_sizing_cross_size_column',
    ui.text('HH HH')
  )
  show(
    ui,
    'intrinsic_sizing_main_size_aspect_ratio_stretched_column',
    ui.column().width(100)
      .child(ui.row().aspectRatio(0.5))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_aspect_ratio_stretched_row',
    ui.row().height(100)
      .child(ui.row().aspectRatio(2))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_column_negative_margin_padding_border',
    ui.column()
      .child(ui.row().paddingTop(5).borderBottom(1).marginTop(-2))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_column_wrap_negative_margin_multiple_items',
    ui.column().flexWrap()
      .child(ui.row().height(100))
      .child(ui.row().height(0).marginTop(-10))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_min_size',
    ui.row().width(300).height(200)
      .child(ui.row().justifyCenter().itemsCenter().maxWidth(100).maxHeight(100).padding(10).absolute().left(0).top(0)
        .child(ui.row().minWidth(50).minHeight(50).padding(10)))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_row',
    ui.text('HH HH')
  )
  show(
    ui,
    'intrinsic_sizing_main_size_row_negative_margin_multiple_items',
    ui.row()
      .child(ui.row().width(100))
      .child(ui.row().width(0).marginLeft(-10))
      .child(ui.row().paddingLeft(5).borderRight(1).marginLeft(-10))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_row_negative_margin_padding_border',
    ui.row()
      .child(ui.row().paddingLeft(5).borderRight(1).marginLeft(-2))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_row_nested',
    ui.row()
      .child(ui.text('HH HH'))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_row_wrap',
    ui.row().flexWrap()
      .child(ui.text('HH HH'))
      .child(ui.text('HH HH'))
  )
  show(
    ui,
    'intrinsic_sizing_main_size_row_wrap_negative_margin_multiple_items',
    ui.row().flexWrap()
      .child(ui.row().width(100))
      .child(ui.row().width(0).marginLeft(-10))
      .child(ui.row().width(50))
  )
  show(
    ui,
    'measure_child',
    ui.row()
      .child(ui.text('HHHHHH'))
  )
  show(
    ui,
    'measure_child_absolute',
    ui.row().width(100).height(100)
      .child(ui.text('HHHHHH').absolute())
  )
  show(
    ui,
    'measure_child_constraint',
    ui.row().width(50)
      .child(ui.text('HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH'))
  )
  show(
    ui,
    'measure_child_constraint_padding_parent',
    ui.row().width(50).padding(10)
      .child(ui.text('HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH'))
  )
  show(
    ui,
    'measure_child_with_flex_grow',
    ui.row().width(100)
      .child(ui.row().width(50).height(50))
      .child(ui.text('H H H H H'))
  )
  show(
    ui,
    'measure_child_with_flex_shrink',
    ui.row().width(100)
      .child(ui.row().width(50).height(50))
      .child(ui.text('HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH HHHHHHHHHH'))
  )
  show(
    ui,
    'measure_child_with_min_size_greater_than_available_space',
    ui.column().width(100)
      .child(ui.text('HHHHHHHH HHHHHHHH').minWidth(200))
  )
  show(
    ui,
    'measure_flex_basis_overrides_measure',
    ui.row().width(50).height(50)
      .child(ui.text('H'))
  )
  show(
    ui,
    'measure_height_overrides_measure',
    ui.row()
      .child(ui.text('H').height(5))
  )
  show(
    ui,
    'measure_remeasure_child_after_growing',
    ui.row().itemsStart().width(100)
      .child(ui.row().width(50).height(50))
      .child(ui.text('HH'))
  )
  show(
    ui,
    'measure_remeasure_child_after_shrinking',
    ui.row().itemsStart().width(100)
      .child(ui.row().shrink(0).width(50).height(50))
      .child(ui.text('HH'))
  )
  show(
    ui,
    'measure_remeasure_child_after_stretching',
    ui.row().width(100).height(100)
      .child(ui.text('HH'))
  )
  show(
    ui,
    'measure_root',
    ui.text('HHHHHH')
  )
  show(
    ui,
    'measure_stretch_overrides_measure',
    ui.row().width(20).height(10)
      .child(ui.row().grow(1).basis(5))
      .child(ui.text('H').grow(1).basis(5))
  )
  show(
    ui,
    'measure_width_overrides_measure',
    ui.row()
      .child(ui.text('HHHHHHHHHH').width(50))
  )
  return 0
}
