#!/bin/bash
until pg_isready -h db -U yalu_user; do sleep 1; done
python manage.py migrate
nohup python manage.py run_huey > /tmp/huey.log 2>&1 &
sleep 2
exec python manage.py runserver 0.0.0.0:8000
