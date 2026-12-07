-- Apply after 015. The next normal meta refresh publishes the new JSON fields.
BEGIN;

CREATE OR REPLACE VIEW public.v_tft_item_stats WITH (security_invoker=true) AS
WITH usage AS (
 SELECT DISTINCT participant_id,item_name FROM public.v_tft_meta_equipment
), stats AS (
 SELECT item_name,count(*) AS sample_count,avg(p.placement) AS avg_placement,
 avg((p.placement<=4)::int) AS top4_rate,avg((p.placement=1)::int) AS win_rate
 FROM usage JOIN public.v_tft_meta_participants p USING(participant_id) GROUP BY item_name
), pairs AS (
 -- Equipment already deduplicates each participant/champion/item observation.
 SELECT e.item_name,e.character_id,count(*) AS sample_count,avg(p.placement) AS avg_placement,
 avg((p.placement<=4)::int) AS top4_rate,avg((p.placement=1)::int) AS win_rate
 FROM public.v_tft_meta_equipment e
 JOIN public.v_tft_meta_participants p USING(participant_id)
 GROUP BY e.item_name,e.character_id
), ranked AS (
 SELECT *,row_number() OVER(PARTITION BY item_name ORDER BY sample_count DESC,character_id) AS rn FROM pairs
), common AS (
 SELECT item_name,jsonb_agg(jsonb_build_object(
 'id',character_id,'sample_count',sample_count,'avg_placement',avg_placement,
 'top4_rate',top4_rate,'win_rate',win_rate
 ) ORDER BY sample_count DESC,character_id) AS common_champions
 FROM ranked WHERE rn<=5 GROUP BY item_name
)
SELECT s.*,coalesce(c.common_champions,'[]'::jsonb) AS common_champions FROM stats s LEFT JOIN common c USING(item_name);

COMMIT;
