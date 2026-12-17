-- P2-24: los objetos nuevos en public no se exponen por defecto a los roles de la Data API.
-- Cada migracion debe conceder acceso de forma explicita.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated, service_role;

-- Las funciones nuevas tampoco deben ser ejecutables por PUBLIC por defecto.
alter default privileges for role postgres
  revoke execute on functions from public;
