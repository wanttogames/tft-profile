-- The next normal meta refresh publishes champion-first item performance.
BEGIN;

CREATE OR REPLACE VIEW public.v_tft_champion_stats WITH (security_invoker=true) AS
WITH usage AS (
 -- Average duplicate copies within one board first: each participant contributes one sample.
 SELECT participant_id,character_id,avg(tier) AS board_star_level
 FROM public.tft_units JOIN public.v_tft_meta_participants USING(participant_id) GROUP BY participant_id,character_id
), stats AS (
 SELECT character_id,count(*) AS sample_count,avg(p.placement) AS avg_placement,
 avg((p.placement<=4)::int) AS top4_rate,avg((p.placement=1)::int) AS win_rate,avg(board_star_level) AS avg_star_level
 FROM usage JOIN public.v_tft_meta_participants p USING(participant_id) GROUP BY character_id
), pairs AS (
 SELECT e.character_id,e.item_name,count(*) AS sample_count,avg(p.placement) AS avg_placement,
 avg((p.placement<=4)::int) AS top4_rate,avg((p.placement=1)::int) AS win_rate
 FROM public.v_tft_meta_equipment e
 JOIN public.v_tft_meta_participants p USING(participant_id)
 GROUP BY e.character_id,e.item_name
), ranked AS (
 SELECT *,row_number() OVER(PARTITION BY character_id ORDER BY sample_count DESC,item_name) AS rn FROM pairs
), common AS (
 SELECT character_id,jsonb_agg(jsonb_build_object('id',item_name,'sample_count',sample_count,
 'avg_placement',avg_placement,'top4_rate',top4_rate,'win_rate',win_rate) ORDER BY sample_count DESC,item_name) AS common_items
 FROM ranked WHERE rn<=5 GROUP BY character_id
)
SELECT s.*,coalesce(c.common_items,'[]'::jsonb) AS common_items FROM stats s LEFT JOIN common c USING(character_id);

COMMIT;
