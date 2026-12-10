-- The next normal meta refresh publishes stage performance.
BEGIN;

CREATE OR REPLACE VIEW public.v_tft_trait_stats WITH (security_invoker=true) AS
WITH usage AS (
 SELECT p.participant_id,p.placement,t.name AS trait_name,t.tier_current
 FROM public.v_tft_meta_participants p JOIN public.tft_traits t USING(participant_id) WHERE t.tier_current>0
), counts AS (
 SELECT trait_name,tier_current,count(*) AS sample_count,
 avg(placement) AS avg_placement, avg((placement<=4)::int) AS top4_rate,
 avg((placement=1)::int) AS win_rate
 FROM usage GROUP BY trait_name,tier_current
), tiers AS (
 SELECT trait_name,jsonb_agg(jsonb_build_object('tier_current',tier_current,'sample_count',sample_count,
 'avg_placement',avg_placement,'top4_rate',top4_rate,'win_rate',win_rate) ORDER BY tier_current) AS tier_samples
 FROM counts GROUP BY trait_name
)
SELECT trait_name,count(*) AS sample_count,avg(placement) AS avg_placement,
 avg((placement<=4)::int) AS top4_rate,avg((placement=1)::int) AS win_rate,avg(tier_current) AS avg_tier_current,tiers.tier_samples
FROM usage JOIN tiers USING(trait_name) GROUP BY trait_name,tiers.tier_samples;

COMMIT;
