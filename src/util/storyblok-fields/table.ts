/**
 * A single cell in the table header row.
 * `component` is always `"_table_head"`.
 */
export interface StoryblokTableHead {
  _uid: string;
  value: string;
  component: '_table_head';
}

/**
 * A single data cell in a table body row.
 * `component` is always `"_table_col"`.
 */
export interface StoryblokTableCol {
  _uid: string;
  value: string;
  component: '_table_col';
}

/**
 * A body row in the table. Contains an array of `_table_col` cells.
 * `component` is always `"_table_row"`.
 */
export interface StoryblokTableRow {
  _uid: string;
  body: StoryblokTableCol[];
  component: '_table_row';
}

/**
 * Full shape of a Storyblok **Table** field as returned by the Delivery API.
 *
 * The API splits the table into `thead` (first row, header cells) and
 * `tbody` (subsequent rows), each with a `component` identifier.
 *
 * ```json
 * {
 *   "fieldtype": "table",
 *   "thead": [{ "_uid": "…", "value": "Column 1", "component": "_table_head" }],
 *   "tbody": [{
 *     "_uid": "…",
 *     "component": "_table_row",
 *     "body": [{ "_uid": "…", "value": "Row 1 Cell 1", "component": "_table_col" }]
 *   }]
 * }
 * ```
 * Ref: https://www.storyblok.com/docs/concepts/fields#table
 */
export interface StoryblokTable {
  fieldtype: 'table';
  thead: StoryblokTableHead[];
  tbody: StoryblokTableRow[];
}

/**
 * Parses a Storyblok **Table** field.
 *
 * Returns `null` when the field is unset or the table has no header columns
 * (a table with no header is effectively empty in the editor).
 *
 * @param table - Raw value from a Storyblok `table` field.
 * @returns A typed `StoryblokTable` object, or `null` if absent/empty.
 *
 * @example
 * const table = parseStoryblokTable(blok.pricing_table)
 * if (table) {
 *   table.thead.map((col) => <th key={col._uid}>{col.value}</th>)
 *   table.tbody.map((row) => (
 *     <tr key={row._uid}>
 *       {row.body.map((cell) => <td key={cell._uid}>{cell.value}</td>)}
 *     </tr>
 *   ))
 * }
 */
export function parseStoryblokTable(
  table?: StoryblokTable
): StoryblokTable | null {
  if (!table || !table.thead || table.thead.length === 0) return null;
  return table;
}
