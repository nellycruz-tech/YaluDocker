from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [
        ('catalogo', '0004_terminobusqueda_termino_trgm_idx'),
    ]

    operations = [
        migrations.AddField(
            model_name='producto',
            name='peso_gramos',
            field=models.PositiveIntegerField(
                default=0,
                help_text='Peso del producto en gramos. Ej: 500 = 500g = 0.5kg'
            ),
        ),
    ]