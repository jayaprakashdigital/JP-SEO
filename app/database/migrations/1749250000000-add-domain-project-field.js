// Migration: Adds project field to domain table for multi-project grouping.

module.exports = {
   up: (queryInterface, Sequelize) => {
      return queryInterface.sequelize.transaction(async (t) => {
         try {
            const domainTableDefinition = await queryInterface.describeTable('domain');
            if (domainTableDefinition && !domainTableDefinition.project) {
               await queryInterface.addColumn('domain', 'project', { type: Sequelize.DataTypes.STRING, defaultValue: '' }, { transaction: t });
               // Seed existing known domains with project names
               await queryInterface.sequelize.query(
                  `UPDATE domain SET project = 'DrShiv Digital' WHERE domain = 'drshivdiggikar.com'`,
                  { transaction: t },
               );
               await queryInterface.sequelize.query(
                  `UPDATE domain SET project = 'SaiShub Tours' WHERE domain = 'saishubtours.in'`,
                  { transaction: t },
               );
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
            if (domainTableDefinition && domainTableDefinition.project) {
               await queryInterface.removeColumn('domain', 'project', { transaction: t });
            }
         } catch (error) {
            console.log('error :', error);
            throw error;
         }
      });
   },
};
