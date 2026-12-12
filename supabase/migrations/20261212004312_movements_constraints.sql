-- P2-12: integridad de movimientos tambien en la base de datos.
-- El schema de Zod ya valida ambos campos; esto evita escrituras invalidas fuera del cliente.
alter table public.movements
  add constraint movements_amount_positive
    check (amount > 0),
  add constraint movements_payment_method_valid
    check (payment_method in ('cash', 'transfer', 'deposit', 'credit_card'));
