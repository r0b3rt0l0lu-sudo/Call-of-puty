-- El plan sale de `subscriptions`; esta columna no la lee nadie y el usuario podía editarla en su propia fila.
alter table profiles drop column if exists plan;
