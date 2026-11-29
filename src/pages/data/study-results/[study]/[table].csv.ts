import type { APIRoute, GetStaticPaths } from 'astro';
import { csvFormat } from 'd3';
import { studyResultTables } from '@data/studyResultData';

export const getStaticPaths: GetStaticPaths = () => Object.entries(studyResultTables).flatMap(([study, tables]) =>
  Object.entries(tables).map(([table, rows]) => ({ params: { study, table }, props: { rows } })),
);

export const GET: APIRoute = ({ props, params }) => new Response(`${csvFormat(props.rows)}\n`, {
  headers: {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${params.study}-${params.table}.csv"`,
  },
});
