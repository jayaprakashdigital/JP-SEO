// Migration: Adds gsc_property field to domain table for per-domain OAuth GSC panel property override.

module.exports = {
   up: (queryInterface, Sequelize) => {
      return queryInterface.sequelize.transaction(async (t) => {
         try {
            const domainTableDefinition = await queryInterface.describeTable('domain');
            if (domainTableDefinition && !domainTableDefinition.gsc_property) {
               await queryInterface.addColumn('domain', 'gsc_property', { type: Sequelize.DataTypes.STRING }, { transaction: t });
            }
         } catch (error) {
            console.log('error :', error);
            throw error;
         }
      });
   },
   down: (queryInterface) => {
      return queryInterface.sequelize.transaction(async (t) => {
         try {
            const domainTableDefinition = await queryInterface.describeTable('domain');
            if (domainTableDefinition && domainTableDefinition.gsc_property) {
               await queryInterface.removeColumn('domain', 'gsc_property', { transaction: t });
            }
         } catch (error) {
            console.log('error :', error);
            throw error;
         }
      });
   },
};
