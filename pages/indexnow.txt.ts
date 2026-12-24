import type { GetServerSideProps } from 'next'
import { send } from '../lib/xml.ts'

/** Proves ownership of the IndexNow key. */
export const getServerSideProps: GetServerSideProps = async ({ res }) =>
  process.env.INDEXNOW_KEY ? send(res, 'text/plain', process.env.INDEXNOW_KEY) : { notFound: true }
export default function Key() { return null }
