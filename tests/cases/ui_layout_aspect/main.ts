// Boxes whose one side follows the other by an aspect ratio.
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
    'aspect_ratio_flex_column_fill_height',
    ui.column().itemsStart().width(100).height(100)
      .child(ui.row().width(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_fill_max_height',
    ui.column().itemsStart().width(100).height(100)
      .child(ui.text('HH HH HH HH HH HH HH HH HH HH HH').maxWidth(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_fill_max_width',
    ui.column().itemsStart().width(100).height(100)
      .child(ui.text('HH HH HH HH').maxHeight(20).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_fill_min_height',
    ui.column().itemsStart().width(100).height(100)
      .child(ui.row().minWidth(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_fill_min_width',
    ui.column().itemsStart().width(100).height(100)
      .child(ui.text('').minHeight(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_fill_width',
    ui.column().itemsStart().width(100).height(100)
      .child(ui.row().height(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_stretch_fill_height',
    ui.column().width(100).height(100)
      .child(ui.row().width(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_stretch_fill_max_height',
    ui.column().width(100).height(100)
      .child(ui.text('HH HH HH HH HH HH HH HH HH HH HH').maxWidth(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_stretch_fill_max_width',
    ui.column().width(100).height(100)
      .child(ui.text('HH HH HH HH').maxHeight(20).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_column_stretch_fill_width',
    ui.column().width(100).height(100)
      .child(ui.row().height(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_fill_height',
    ui.row().itemsStart().width(100).height(100)
      .child(ui.row().width(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_fill_max_height',
    ui.row().itemsStart().width(100).height(100)
      .child(ui.text('HH HH HH HH HH HH HH HH HH HH HH').maxWidth(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_fill_max_width',
    ui.row().itemsStart().width(100).height(100)
      .child(ui.text('HH HH HH HH').maxHeight(20).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_fill_min_height',
    ui.row().itemsStart().width(100).height(100)
      .child(ui.row().minWidth(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_fill_min_width',
    ui.row().itemsStart().width(100).height(100)
      .child(ui.text('').minHeight(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_fill_width',
    ui.row().itemsStart().width(100).height(100)
      .child(ui.row().height(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_stretch_fill_height',
    ui.row().width(100).height(100)
      .child(ui.row().width(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_stretch_fill_max_height',
    ui.row().width(100).height(100)
      .child(ui.text('HH HH HH HH HH HH HH HH HH HH HH').maxWidth(40).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_stretch_fill_max_width',
    ui.row().width(100).height(100)
      .child(ui.text('HH HH HH HH').maxHeight(20).aspectRatio(2))
  )
  show(
    ui,
    'aspect_ratio_flex_row_stretch_fill_width',
    ui.row().width(100).height(100)
      .child(ui.row().height(40).aspectRatio(2))
  )
  return 0
}
