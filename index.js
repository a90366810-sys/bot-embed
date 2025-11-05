// Code Nexus => https://discord.gg/Tpwgkj9gzj

const { Client, GatewayIntentBits, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
require('dotenv').config();

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.once('ready', async () => {
    console.log(`✅ Bot is ready as ${client.user.tag}`);
    const guildId = process.env.GUILD_ID;
    const guild = client.guilds.cache.get(guildId);
    
    if (guild) {
        await guild.commands.create(
            new SlashCommandBuilder()
                .setName('sendembed')
                .setDescription('📢 أرسل رسالة إيمبيد إلى أي قناة')
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('📌 اختر القناة التي تريد الإرسال إليها')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('title')
                        .setDescription('📝 عنوان الإيمبيد')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('color')
                        .setDescription('🎨 لون الإيمبيد (Hex مثل #ff0000)')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('thumbnail')
                        .setDescription('🖼 رابط صورة مصغرة')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('image')
                        .setDescription('📸 رابط صورة رئيسية')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('footer')
                        .setDescription('📌 نص الفوتر (الأسفل)')
                        .setRequired(false))
                .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        );
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isCommand()) return;
    
    if (interaction.commandName === 'sendembed') {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return interaction.reply({ content: "❌ ليس لديك إذن لاستخدام هذا الأمر!", ephemeral: true });
        }

        const channel = interaction.options.getChannel('channel');
        const title = interaction.options.getString('title');
        const color = interaction.options.getString('color') || '#0099ff';
        const thumbnail = interaction.options.getString('thumbnail');
        const image = interaction.options.getString('image');
        const footer = interaction.options.getString('footer') || `by: ${interaction.user.username}`;

        const modal = new ModalBuilder()
            .setCustomId(`embedModal-${interaction.id}`)
            .setTitle('📝 وصف الإيمبيد');

        const descriptionInput = new TextInputBuilder()
            .setCustomId('embedDescription')
            .setLabel('اكتب الوصف هنا:')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        const actionRow = new ActionRowBuilder().addComponents(descriptionInput);
        modal.addComponents(actionRow);

        try {
            await interaction.showModal(modal);

            const filter = (i) => i.customId === `embedModal-${interaction.id}` && i.user.id === interaction.user.id;
            interaction.awaitModalSubmit({ filter, time: 60000 })
                .then(async (modalInteraction) => {
                    const description = modalInteraction.fields.getTextInputValue('embedDescription');

                    const embed = new EmbedBuilder()
                        .setTitle(title)
                        .setDescription(description)
                        .setColor(color)
                        .setTimestamp();

                    if (thumbnail) embed.setThumbnail(thumbnail);
                    if (image) embed.setImage(image);
                    if (footer) embed.setFooter({ text: footer, iconURL: interaction.user.displayAvatarURL() });

                    await channel.send({ embeds: [embed] });
                    await modalInteraction.reply({ content: `✅ تم إرسال الإيمبيد إلى ${channel}!`, ephemeral: true });
                })
                .catch(async (err) => {
                    console.error(err);
                    await interaction.followUp({ content: "❌ لم يتم إدخال الوصف في الوقت المحدد!", ephemeral: true });
                });

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: "❌ حدث خطأ أثناء فتح المودال!", ephemeral: true });
        }
    }
});

client.login(process.env.TOKEN);

// Code Nexus => https://discord.gg/Tpwgkj9gzj