export function parsePostgresConnectionString(connectionString: string) {
  const url = new URL(connectionString);

  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 5432,
    database: url.pathname.replace(/^\//, "") || "postgres",
    user: decodeURIComponent(url.username),
    pass: decodeURIComponent(url.password),
    ssl: "require" as const
  };
}
