import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/post/CodeBlock";
import { Figure } from "@/components/post/Figure";
import { PipelineDiagram } from "@/components/post/PipelineDiagram";
import { ProjectMaterials } from "@/components/post/ProjectMaterials";
import { code, materials, post } from "@/content/clickhouse-pipeline";

export const metadata: Metadata = {
  title: post.title,
  description: post.summary,
  alternates: { canonical: "/projects/clickhouse-pipeline/" },
  openGraph: {
    type: "article",
    url: "/projects/clickhouse-pipeline/",
    title: post.title,
    description: post.summary,
    publishedTime: post.date,
  },
};

const toc = [
  { id: "network", label: "Locking down the network" },
  { id: "postgres-pipe", label: "ClickPipe 1: Postgres CDC" },
  { id: "kafka-pipe", label: "ClickPipe 2: Kafka" },
  { id: "logs-view", label: "Re-sorting the logs" },
  { id: "rollup-view", label: "Rolling up the telemetry" },
  { id: "test-queries", label: "Test queries" },
  { id: "lessons", label: "What caught me out" },
  { id: "next", label: "What's next" },
];

export default function ClickHousePipelinePage() {
  return (
    <div className="pt-8 lg:pt-12">
      <header className="space-y-4 border-b border-line pb-8">
        <Link href="/projects/" className="inline-block text-sm text-muted hover:text-accent">
          ← Projects
        </Link>
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{post.title}</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-muted">{post.summary}</p>
        <p className="text-sm text-muted">
          <time dateTime={post.date}>{post.dateLabel}</time>
          <a href="#project-materials" className="ml-4 text-accent hover:underline lg:hidden">
            Project materials ↓
          </a>
        </p>
      </header>

      <div className="mt-10">
        <PipelineDiagram />
      </div>

      <div className="mt-12 gap-12 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem]">
        <article className="min-w-0 space-y-14">
          <div className="space-y-5 leading-relaxed">
            <p>
              I wanted to understand ClickHouse by running it against data that keeps moving, not a CSV I loaded once.
              So I built a small version of a common setup: an application database in Postgres, an event stream in
              Kafka, and ClickHouse Cloud next to them for analytics. The data is synthetic. It imitates a multi-tenant
              product called Meridian that produces web clickstream, IoT sensor readings and service logs.
            </p>
            <p>
              Terraform creates the AWS side: two Graviton EC2 instances, one running Postgres 16 and one running a
              single Kafka broker, both in Docker. A Python load generator on each keeps new rows coming. ClickPipes,
              the managed ingestion service in ClickHouse Cloud, does the moving. Most of what I learned came after that,
              in the tables.
            </p>
            <Figure src="/images/clickhouse/data-sources.webp" width={2000} height={407} alt="ClickHouse Cloud data sources page listing two running ClickPipes: EC2 Kafka with 8,138,375 records and Meridian PG with 21,320,849 records">
              Both pipes running, with 8.1 million records from Kafka and 21.3 million from Postgres.
            </Figure>
          </div>

          <PostSection id="network" title="Locking down the network">
            <p>
              ClickPipes connects from the internet, so something on each instance has to accept a connection. I kept
              that to one port and put two checks on it.
            </p>
            <p>
              <strong>First, the IP allowlist.</strong> ClickHouse publishes the{" "}
              <Ext href="https://clickhouse.com/docs/integrations/clickpipes/networking/static-ips">
                static addresses ClickPipes uses in each AWS region
              </Ext>
              . My service is in us-east-1, so the security groups allow those nine addresses on port 22, plus my own so I
              can administer the boxes. Everything else is dropped. Postgres (5432) and Kafka (9092) have no inbound rule
              at all, and both listen only on 127.0.0.1.
            </p>
            <CodeBlock lang="hcl" label="terraform/main.tf" code={code.securityGroup} />
            <p>
              <strong>Second, SSH with ClickHouse&apos;s public key.</strong> An allowlisted address still can&apos;t get
              in without the right key. When you turn on SSH tunneling for a pipe, ClickHouse gives you a public key and
              keeps the private half. I added that key to <C>authorized_keys</C> on each instance. ClickPipes then opens
              an SSH tunnel and talks to the database as if it were local, which is why both pipes are configured with
              the host 127.0.0.1. Postgres CDC and Kafka connect the same way.
            </p>
            <p>
              On the Kafka box I went one step further. The key belongs to a user with no login shell, and it can do
              exactly one thing: forward to the Kafka port.
            </p>
            <CodeBlock lang="sh" label="Kafka instance" code={code.authorizedKeys} />
            <p>
              Inside that tunnel, Kafka still requires TLS and a SCRAM login, and that login can only read. The Postgres
              pipe turns TLS off, because the tunnel already encrypts the traffic.
            </p>
          </PostSection>

          <PostSection id="postgres-pipe" title="ClickPipe 1: Postgres CDC">
            <p>
              Change data capture reads the Postgres write-ahead log, so ClickHouse sees every insert, update and delete
              without anyone querying the source tables. Postgres needs <C>wal_level = logical</C>, a role that can read
              the tables, and a publication listing them. The pipe takes a snapshot first, then follows the log.
            </p>
            <p>
              I mapped three tables: <C>clickstream_events</C>, <C>iot_telemetry</C> and <C>product_logs</C>. The pipe
              created a landing table for each:
            </p>
            <CodeBlock label="Landing table (shortened)" code={code.cdcTable} />
            <p>
              The three <C>_peerdb_</C> columns are how updates work. ClickHouse doesn&apos;t change rows in place, so an
              update arrives as a new row with a higher version. <C>ReplacingMergeTree</C> keeps the newest version of
              each <C>id</C> when it merges parts in the background. Sorting by <C>id</C> is right for that job and wrong
              for almost every analytics query, which is what the first materialized view fixes.
            </p>
            <Figure src="/images/clickhouse/postgres-cdc-metrics.webp" width={2000} height={1256} alt="Metrics page for the Meridian PG ClickPipe: three replicated tables, 21.5 million records moved, a replication lag spike that drops to near zero, and recent sync batches of about 90,000 to 100,000 rows">
              The pipe catching up after the EC2 instances had been off for about a week.
            </Figure>
            <p>
              This screenshot shows two things I had only read about. The replication slot remembers its position, so
              when the instance came back the lag started at several days and dropped to almost nothing within minutes.
              And the batches close on whichever limit comes first: batch 215 filled up at 100,000 rows in 27 seconds,
              while 216 and 217 closed on the 60-second timer with about 90,000 rows each.
            </p>
          </PostSection>

          <PostSection id="kafka-pipe" title="ClickPipe 2: Kafka">
            <p>
              The Kafka pipe reads the <C>iot_telemetry</C> topic as JSON. It samples messages, proposes a column for
              each field, and lets you choose the sort key, partitioning and TTL before it creates the table. This is
              the table I ended up with:
            </p>
            <CodeBlock label="Landing table (shortened)" code={code.kafkaTable} />
            <ul className="list-disc space-y-2 pl-5 marker:text-line">
              <li>
                <strong>Device type first.</strong> There are only four types, and a question about air quality should
                never read thermostat rows.
              </li>
              <li>
                <strong>The hour next, not the raw timestamp.</strong> Rounding keeps rows for one tenant and device
                together within each hour. With the exact time in that position, the columns after it would do very
                little.
              </li>
              <li>
                <strong>Daily partitions and a 7-day TTL.</strong> Raw readings are only for recent detail. History lives
                in the rollup.
              </li>
            </ul>
            <p>
              ClickPipes also creates an error table, <C>iot_telemetry_clickpipes_error</C>, for messages that don&apos;t
              parse. After 8.5 million messages mine is still empty.
            </p>
            <Figure src="/images/clickhouse/kafka-metrics.webp" width={2000} height={1260} alt="Metrics page for the EC2 Kafka ClickPipe: 8,198,435 total records, about 30,000 records ingested a minute, latency around 3 seconds, and no system or record errors">
              About 30,000 records a minute at roughly 3 seconds of latency, on a pipe with an eighth of a CPU core.
            </Figure>
          </PostSection>

          <PostSection id="logs-view" title="Materialized view 1: re-sorting the logs">
            <p>
              A ClickHouse materialized view is closer to an insert trigger than to a saved query. Each block of rows
              that lands in the source table runs through the view&apos;s <C>SELECT</C>, and the result is written to
              another table. That makes it a good way to keep a second copy of the data in a better order.
            </p>
            <p>
              Log searches usually start with a time range, a service and a level. So the new table sorts by exactly
              those, and adds two skip indexes for the searches that don&apos;t: a bloom filter for trace IDs, and a text
              index on the JSON attributes.
            </p>
            <CodeBlock label="product_logs.sql (shortened)" code={code.logsTable} />
            <p>
              The order of the last two steps matters. If you backfill first, rows that arrive before the view exists are
              lost. Creating the view first means some rows are copied twice, but both copies have the same sort key and
              version, so <C>ReplacingMergeTree</C> can collapse them.
            </p>
          </PostSection>

          <PostSection id="rollup-view" title="Materialized view 2: rolling up the telemetry">
            <p>
              Dashboards want averages over time, not individual readings. The second view turns the Kafka stream into
              one row per device per five minutes.
            </p>
            <CodeBlock label="iot_telemetry_5m.sql (shortened)" code={code.rollup} />
            <p>
              The odd-looking column types are the important part. A view only sees one insert at a time, so one
              device&apos;s five-minute window is usually spread over several inserts. Counts, minimums and maximums can
              be combined later as they are, which is what <C>SimpleAggregateFunction</C> is for. Averages can&apos;t: the
              average of two averages is wrong unless both cover the same number of rows. <C>avgState</C> stores the sum
              and the count instead, and <C>avgMerge</C> finishes the calculation when you query.
            </p>
            <p>
              The rollup also changes the sort key to start with <C>tenant_id</C>, because a customer dashboard always
              filters on one tenant.
            </p>
          </PostSection>

          <PostSection id="test-queries" title="Test queries">
            <p>
              I ran the same questions against the landing tables and the new ones. The number to watch is rows read,
              since it explains the speed and doesn&apos;t depend on what else the service is doing.
            </p>
            <div className="overflow-x-auto rounded-xl border border-line bg-card [scrollbar-width:thin] [scrollbar-color:var(--line)_transparent]" tabIndex={0} role="region" aria-label="Test query results">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium">Question</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-medium">Landing table</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-medium">New table</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-medium">Rows read</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tabular-nums">
                  <ResultRow q="Errors in one service, one hour" before="3,875,152 rows" beforeSub="126 MiB, 408 ms" after="32,768 rows" afterSub="0.9 MiB, 142 ms" gain="118× fewer" />
                  <ResultRow q="Find one trace ID" before="3,875,152 rows" beforeSub="130 MiB, 593 ms" after="65,536 rows" afterSub="2.6 MiB, 515 ms" gain="59× fewer" />
                  <ResultRow q="CO₂ per 5 minutes, one tenant, one hour" before="141,154 rows" beforeSub="9.0 MiB, 248 ms" after="106,496 rows" afterSub="5.1 MiB, 59 ms" gain="1.3× fewer" />
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted">
              Measured on December 30, 2026 with the query condition cache off. One run each, so treat the times as rough.
              Both tables are on the same service, which was also loading data at the time.
            </p>

            <h3 className="pt-2 font-semibold tracking-tight">Errors in one service</h3>
            <CodeBlock code={code.errorsQuery} />
            <p>
              On the landing table this reads all 3.9 million rows, because an <C>id</C> sort key says nothing about
              time, service or level. On the new table the primary index narrows it to 4 granules, the blocks of 8,192
              rows that ClickHouse reads as a unit.
            </p>

            <h3 className="pt-2 font-semibold tracking-tight">One trace ID</h3>
            <CodeBlock code={code.explain} />
            <p>
              <C>EXPLAIN indexes = 1</C> became my favorite tool here. It shows which index removed which granules, so I
              could tell whether an index was working instead of guessing from the timing. The timing alone would have
              misled me: this query read 59 times fewer rows but was only slightly faster on a single run.
            </p>

            <h3 className="pt-2 font-semibold tracking-tight">Searching inside JSON</h3>
            <CodeBlock code={code.tokenQuery} />
            <p>
              Filtering on <C>JSONExtractString</C> alone reads every granule, because the text index can&apos;t see
              through the function call. Adding <C>hasAllTokens</C> on the raw column brings it from 481 granules to 79,
              and the exact check then removes any false matches.
            </p>

            <h3 className="pt-2 font-semibold tracking-tight">Reading the rollup</h3>
            <CodeBlock code={code.rollupQuery} />
            <p>
              All twelve windows came back with the same counts, averages and maximums as the raw table, which is the
              check I cared about most. The savings in rows read were small, though. My simulated devices report only a
              few times in five minutes, so there isn&apos;t much to collapse. A fleet reporting every second would look
              very different.
            </p>
            <p>
              The bigger win is retention. A week after the first load, about half of the raw readings had already
              expired: 4.1 million rows were left. The rollup still accounted for all 8.5 million, in 1.8 million rows and
              about a quarter of the space.
            </p>
          </PostSection>

          <PostSection id="lessons" title="What caught me out">
            <dl className="space-y-5">
              <Lesson title="Duplicates stay until a merge happens">
                Ten days after the backfill, <C>product_logs</C> still held 30,060 extra rows from the overlap between the
                view and the backfill. ClickHouse merges when it decides to, not on a schedule. Until then you need{" "}
                <C>FINAL</C>, or a query that removes duplicates itself.
              </Lesson>
              <Lesson title="Missing values became zeros">
                Power meters don&apos;t report a temperature, but the landing column isn&apos;t nullable, so a million
                readings arrived as 0 °C. Nothing failed. The averages would just have been quietly wrong. The view turns
                those zeros back into <C>NULL</C>.
              </Lesson>
              <Lesson title="The CDC staging table is the biggest one">
                ClickPipes keeps the raw change stream in its own table for 90 days. Mine is 2.0 GiB, larger than the
                three landing tables put together (1.5 GiB). It&apos;s worth including when you estimate storage.
              </Lesson>
            </dl>
          </PostSection>

          <PostSection id="next" title="What's next">
            <p>
              The next view turns the clickstream into one row per session: entry page, exit page, revenue, and how far
              the visitor got from page view to purchase. The SQL is written but not running yet.
            </p>
            <p>
              Testing it against the live data already paid off. A session&apos;s events are spread over 2.6 CDC batches
              on average, so every column has to survive being merged. And in 11% of the 705,000 sessions, the event with
              the earliest timestamp had no referrer while a later one did, because client clocks aren&apos;t reliable.
              Taking the first referrer would have counted all of those as direct traffic, so the view takes the first one
              that isn&apos;t empty.
            </p>
            <p>
              Overlap isn&apos;t harmless for this one, either. Counting a row twice doubles the revenue, so I&apos;ll
              pause the pipe before the backfill.
            </p>
          </PostSection>
        </article>

        <aside className="mt-14 lg:mt-0">
          <ProjectMaterials groups={materials} />
          <nav aria-label="On this page" className="mt-8 hidden space-y-3 px-5 lg:sticky lg:top-8 lg:block">
            <h2 className="text-sm font-semibold tracking-tight">On this page</h2>
            <ul className="space-y-2 text-sm text-muted">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="hover:text-accent">
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href="#project-materials" className="inline-block pt-2 text-sm font-medium text-accent hover:underline">
              Project materials ↑
            </a>
          </nav>
        </aside>
      </div>
    </div>
  );
}

function PostSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-5 leading-relaxed">
      <h2 id={id} className="scroll-mt-8 text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Inline code. */
function C({ children }: { children: ReactNode }) {
  return <code className="rounded bg-line/50 px-1 py-0.5 font-mono text-[0.875em] break-words">{children}</code>;
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">
      {children}
    </a>
  );
}

function ResultRow({ q, before, beforeSub, after, afterSub, gain }: {
  q: string;
  before: string;
  beforeSub: string;
  after: string;
  afterSub: string;
  gain: string;
}) {
  return (
    <tr className="align-top">
      <th scope="row" className="px-4 py-3 font-medium">{q}</th>
      <td className="px-4 py-3 text-right whitespace-nowrap">
        {before}
        <span className="block text-xs text-muted">{beforeSub}</span>
      </td>
      <td className="px-4 py-3 text-right whitespace-nowrap">
        {after}
        <span className="block text-xs text-muted">{afterSub}</span>
      </td>
      <td className="px-4 py-3 text-right font-medium whitespace-nowrap text-accent">{gain}</td>
    </tr>
  );
}

function Lesson({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="font-medium">{title}</dt>
      <dd>{children}</dd>
    </div>
  );
}
