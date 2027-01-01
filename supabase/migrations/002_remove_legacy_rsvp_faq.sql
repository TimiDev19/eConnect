-- Remove obsolete RSVP entries from previously saved public FAQs.
update public.event_settings
set value = jsonb_set(value, '{faq}', coalesce((
  select jsonb_agg(
    case when coalesce(item->>'answer','') ~* '(rsvp|globaleclubsconnect)'
      then jsonb_set(item, '{answer}', to_jsonb('Registration details will be announced by the Planning Committee.'::text))
      else item end
    order by ordinal
  )
  from jsonb_array_elements(value->'faq') with ordinality as entries(item, ordinal)
  where coalesce(item->>'question','') !~* '(rsvp|globaleclubsconnect)'
), '[]'::jsonb)), updated_at = now()
where id = 'public' and jsonb_typeof(value->'faq') = 'array';
