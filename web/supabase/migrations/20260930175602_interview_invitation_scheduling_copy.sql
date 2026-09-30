-- Replace the interview invitation body with the approved scheduling message.
-- Keep the existing subject and activation setting.
update public.notification_templates
set body_template = $invitation$Bună!

Din partea echipei Interact Sfântul Sava, suntem fericiți să te anunțăm că ai trecut de etapa formularelor și că te așteptăm la un interviu, unde vom avea ocazia să te cunoaștem mai bine!

Mai jos găsești linkul prin care îți poți alege unul dintre intervalele disponibile. Te-am ruga, dacă este posibil, să alegi mai întâi un interval de joi sau vineri, în cazul în care acestea nu au fost încă ocupate.

Felicitări și îți mulțumim pentru dorința de a face parte din familia Interact Sfântul Sava! Abia așteptăm să te cunoaștem!

https://docs.google.com/spreadsheets/d/1FqbeEX_btNt1kiUHBUEhN0hdxW5iJGg-249RMpG8JGo/edit?usp=sharing$invitation$
where key = 'interview_invitation';
